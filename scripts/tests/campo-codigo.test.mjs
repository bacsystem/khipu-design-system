// CampoCodigo: la lógica de las casillas (lib/codigo-verificacion) y el marcado (casillas, nombres accesibles, Campo).
// Sin DOM: la interacción se prueba en las funciones puras que usa el componente, y el marcado con renderToStaticMarkup.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { soloDigitos, casillaAlcanzable, escribirDigitos, borrarDigito, textoEscrito, LONGITUD_CODIGO } = await cargarTsx("lib/codigo-verificacion");
const { CampoCodigo, TEXTOS_CAMPO_CODIGO_ES } = await cargarTsx("components/formularios/campo-codigo");
const { Campo } = await cargarTsx("components/formularios/campo");

const N = 6;

test("la longitud por defecto es 6", () => {
  assert.equal(LONGITUD_CODIGO, 6);
});

test("soloDigitos quita espacios, guiones y letras y corta a la longitud", () => {
  assert.equal(soloDigitos("123 456", N), "123456");
  assert.equal(soloDigitos("12-34-56-78", N), "123456");
  assert.equal(soloDigitos("abc", N), "");
  assert.equal(soloDigitos("٣٤٥", N), "", "solo dígitos ASCII");
});

test("escribir un dígito avanza el foco; en la última casilla se queda", () => {
  assert.deepEqual(escribirDigitos("", 0, "4", N), { codigo: "4", foco: 1 });
  assert.deepEqual(escribirDigitos("12345", 5, "6", N), { codigo: "123456", foco: 5 });
});

test("escribir sobre una casilla con dígito lo reemplaza sin correr los demás", () => {
  assert.deepEqual(escribirDigitos("123456", 2, "9", N), { codigo: "129456", foco: 3 });
});

test("escribir más allá de la primera vacía escribe en la primera vacía (sin huecos)", () => {
  assert.deepEqual(escribirDigitos("12", 5, "3", N), { codigo: "123", foco: 3 });
});

test("una letra no cambia nada", () => {
  assert.deepEqual(escribirDigitos("12", 2, "a", N), { codigo: "12", foco: 2 });
});

test("pegar el código entero en cualquier casilla rellena todas", () => {
  for (const indice of [0, 3, 5]) assert.deepEqual(escribirDigitos("", indice, "123456", N), { codigo: "123456", foco: 5 });
  assert.deepEqual(escribirDigitos("987654", 4, " 123-456 ", N), { codigo: "123456", foco: 5 });
  assert.deepEqual(escribirDigitos("", 0, "12345678", N), { codigo: "123456", foco: 5 }, "lo que sobra se descarta");
});

test("pegar parte del código rellena desde la casilla", () => {
  assert.deepEqual(escribirDigitos("1", 1, "234", N), { codigo: "1234", foco: 4 });
  assert.deepEqual(escribirDigitos("123456", 4, "99", N), { codigo: "123499", foco: 5 });
});

test("Retroceso: con dígito lo borra y corre los de la derecha; vacía vuelve a la anterior y la borra", () => {
  assert.deepEqual(borrarDigito("123456", 5, N), { codigo: "12345", foco: 5 });
  assert.deepEqual(borrarDigito("123456", 2, N), { codigo: "12456", foco: 2 });
  assert.deepEqual(borrarDigito("123", 3, N), { codigo: "12", foco: 2 });
  assert.deepEqual(borrarDigito("", 0, N), { codigo: "", foco: 0 });
});

test("el foco nunca pasa de la primera vacía ni sale del rango", () => {
  assert.equal(casillaAlcanzable("12", 5, N), 2);
  assert.equal(casillaAlcanzable("123456", 9, N), 5);
  assert.equal(casillaAlcanzable("123", -1, N), 0);
});

test("textoEscrito: al teclear sobre un dígito toma el nuevo (el que queda antes del cursor)", () => {
  assert.equal(textoEscrito("37", "3", 2), "7");
  assert.equal(textoEscrito("73", "3", 1), "7");
  assert.equal(textoEscrito("5", "", 1), "5");
  assert.equal(textoEscrito("123456", "", 6), "123456", "un autocompletado se devuelve entero");
});

const html = (props) => renderToStaticMarkup(createElement(CampoCodigo, { id: "codigo", ...props }));
const casillas = (marcado) => marcado.match(/<input(?![^>]*type="hidden")[^>]*>/g) ?? [];

test("pinta 6 casillas numéricas en un grupo con nombre; cada una dice su posición", () => {
  const salida = html({});
  assert.match(salida, /^<div role="group" aria-label="Código de verificación"/);
  const lista = casillas(salida);
  assert.equal(lista.length, 6);
  lista.forEach((casilla, i) => {
    assert.match(casilla, /inputMode="numeric"/);
    assert.match(casilla, new RegExp(`aria-label="Dígito ${i + 1} de 6"`));
    assert.doesNotMatch(casilla, /maxLength/i, "sin maxLength: el autocompletado entra entero en una casilla");
  });
  assert.match(lista[0], /id="codigo"/);
  assert.match(lista[1], /id="codigo-2"/);
  assert.match(lista[0], /autoComplete="one-time-code"/);
  assert.match(lista[1], /autoComplete="off"/);
});

test("muestra el valor controlado, solo con dígitos, y la longitud se puede cambiar", () => {
  const lista = casillas(html({ valor: "12a3", longitud: 4 }));
  assert.equal(lista.length, 4);
  assert.deepEqual(lista.map((c) => c.match(/value="([^"]*)"/)?.[1]), ["1", "2", "3", ""]);
});

test("solo la primera casilla vacía entra en el orden de tabulación", () => {
  const lista = casillas(html({ defaultValor: "12" }));
  assert.deepEqual(lista.map((c) => c.match(/tabindex="(-?\d)"/i)?.[1]), ["-1", "-1", "0", "-1", "-1", "-1"]);
});

test("con name lleva el código en un input oculto", () => {
  assert.match(html({ name: "codigo", valor: "123" }), /<input type="hidden" name="codigo" value="123"\/>/);
  assert.doesNotMatch(html({}), /type="hidden"/);
});

test("dentro de un Campo con error: todas las casillas aria-invalid y el grupo descrito por el error", () => {
  const salida = renderToStaticMarkup(
    createElement(Campo, { id: "codigo", etiqueta: "Código", error: "El código no es válido." }, createElement(CampoCodigo, { id: "codigo" })),
  );
  assert.match(salida, /<label for="codigo"/);
  assert.match(salida, /role="group"[^>]*aria-describedby="codigo-error"/);
  for (const casilla of casillas(salida)) assert.match(casilla, /aria-invalid="true"/);
  assert.equal((salida.match(/aria-describedby=/g) ?? []).length, 1, "el mensaje se enlaza una sola vez");
});

test("los textos se traducen", () => {
  const salida = html({ longitud: 2, textos: { grupo: "Verification code", digito: (p, t) => `Digit ${p} of ${t}` } });
  assert.match(salida, /aria-label="Verification code"/);
  assert.match(salida, /aria-label="Digit 2 of 2"/);
  assert.equal(TEXTOS_CAMPO_CODIGO_ES.digito(1, 6), "Dígito 1 de 6");
});
