// CampoCodigo: la lógica de las casillas (lib/codigo-verificacion) y el marcado (casillas, nombres accesibles, Campo).
// Sin DOM: la interacción se prueba en las funciones puras y en los manejadores (`crearControlCodigo`) que usa el
// componente, y el marcado con renderToStaticMarkup.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { soloDigitos, casillaAlcanzable, escribirDigitos, borrarDigito, textoEscrito, crearControlCodigo, LONGITUD_CODIGO } = await cargarTsx("lib/codigo-verificacion");
const { CampoCodigo, TEXTOS_CAMPO_CODIGO_ES } = await cargarTsx("components/formularios/campo-codigo");
const { Campo } = await cargarTsx("components/formularios/campo");

const N = 6;
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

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

const grupo = (marcado) => marcado.match(/<div role="group"[^>]*>/)[0];
const enCampo = (props = {}, idCampo = "codigo") =>
  renderToStaticMarkup(createElement(Campo, { id: idCampo, etiqueta: "PIN" }, createElement(CampoCodigo, { id: "codigo", ...props })));

test("dentro de un Campo con su mismo id, el grupo se llama como la etiqueta y cada casilla por su posición (#337)", () => {
  const salida = enCampo({ longitud: 4 });
  assert.match(grupo(salida), /aria-labelledby="codigo-etiqueta"/);
  assert.doesNotMatch(grupo(salida), /aria-label=/);
  assert.match(salida, /<label for="codigo" id="codigo-etiqueta"[^>]*>PIN</);
  casillas(salida).forEach((casilla, i) => {
    assert.match(casilla, new RegExp(`aria-label="Dígito ${i + 1} de 4"`));
    assert.doesNotMatch(casilla, /aria-labelledby/);
  });
});

test("sin Campo o con otro id, el grupo lleva el nombre por defecto; uno vacío no lo deja sin nombre", () => {
  for (const salida of [html({}), enCampo({}, "otro"), html({ textos: { grupo: "" } }), html({ textos: { grupo: " " } })]) {
    assert.match(grupo(salida), /aria-label="Código de verificación"/);
    assert.doesNotMatch(grupo(salida), /aria-labelledby/);
  }
});

test("textos.grupo manda también dentro de un Campo; traducir solo las casillas no quita la etiqueta", () => {
  const propio = grupo(enCampo({ textos: { grupo: "Verification code" } }));
  assert.match(propio, /aria-label="Verification code"/);
  assert.doesNotMatch(propio, /aria-labelledby/);
  assert.match(grupo(enCampo({ textos: { grupo: " " } })), /aria-labelledby="codigo-etiqueta"/, "solo espacios no es un nombre");
  assert.match(grupo(enCampo({ textos: { digito: (p) => `Digit ${p}` } })), /aria-labelledby="codigo-etiqueta"/);
});

test("los textos se traducen", () => {
  const salida = html({ longitud: 2, textos: { grupo: "Verification code", digito: (p, t) => `Digit ${p} of ${t}` } });
  assert.match(salida, /aria-label="Verification code"/);
  assert.match(salida, /aria-label="Digit 2 of 2"/);
  assert.equal(TEXTOS_CAMPO_CODIGO_ES.digito(1, 6), "Dígito 1 de 6");
});

// Los manejadores de las casillas (`crearControlCodigo`) con casillas falsas. Como en el navegador, `focus()` dispara el
// `onFocus` de la casilla en el acto (si no tenía ya el foco), y lo atiende el control del mismo render: React todavía no
// pintó el código nuevo. Así se reproduce el fallo que corrigió 601c60f (el foco volvía a la casilla anterior).

function montarControl({ codigo = "", longitud = N, foco = null } = {}) {
  const registro = { cambios: [], completos: [], foco, seleccionadas: [] };
  const enfocandoDesdeElCampo = { current: false };
  let control;
  const casillasFalsas = Array.from({ length: longitud }, (_, indice) => ({
    focus() {
      if (registro.foco === indice) return;
      registro.foco = indice;
      control.enfocada(indice, this);
    },
    select() {
      registro.seleccionadas.push(indice);
    },
  }));
  control = crearControlCodigo({
    codigo,
    longitud,
    casilla: (indice) => casillasFalsas[indice],
    enfocandoDesdeElCampo,
    alCambiar: (c) => registro.cambios.push(c),
    alCompletar: (c) => registro.completos.push(c),
  });
  return { control, casillas: casillasFalsas, registro, enfocandoDesdeElCampo };
}

function tecla(key, modificadores = {}) {
  const evento = { key, ctrlKey: false, metaKey: false, altKey: false, prevenido: false, ...modificadores };
  evento.preventDefault = () => (evento.prevenido = true);
  return evento;
}

test("teclear un dígito lo escribe, lo avisa y pasa a la siguiente casilla", () => {
  const { control, registro } = montarControl({ codigo: "", foco: 0 });
  const evento = tecla("4");
  control.tecla(0, evento);
  assert.equal(evento.prevenido, true, "el dígito lo escribe el campo, no el navegador");
  assert.deepEqual(registro.cambios, ["4"]);
  assert.deepEqual(registro.completos, []);
  assert.equal(registro.foco, 1);
});

test("el foco que mueve el campo se queda en la casilla siguiente aunque React no haya pintado el código (601c60f)", () => {
  const { control, registro, enfocandoDesdeElCampo } = montarControl({ codigo: "", foco: 0 });
  control.tecla(0, tecla("4"));
  assert.equal(registro.foco, 1, "con el código viejo («»), onFocus de la casilla 2 no debe devolver el foco a la 1");
  assert.equal(enfocandoDesdeElCampo.current, false, "la marca se baja al terminar");
});

test("teclear el mismo dígito que ya tiene la casilla avanza sin avisar de un cambio", () => {
  const { control, registro } = montarControl({ codigo: "123", foco: 1 });
  const evento = tecla("2");
  control.tecla(1, evento);
  assert.equal(evento.prevenido, true);
  assert.deepEqual(registro.cambios, []);
  assert.equal(registro.foco, 2);
});

test("letras, Tab y atajos con Ctrl, ⌘ o Alt quedan para el navegador", () => {
  for (const evento of [tecla("a"), tecla("Tab"), tecla("1", { ctrlKey: true }), tecla("1", { metaKey: true }), tecla("1", { altKey: true })]) {
    const { control, registro } = montarControl({ codigo: "12", foco: 2 });
    control.tecla(2, evento);
    assert.equal(evento.prevenido, false, evento.key);
    assert.deepEqual(registro.cambios, [], evento.key);
    assert.equal(registro.foco, 2, evento.key);
  }
});

test("onCompleto solo cuando el cambio llena la última casilla", () => {
  const casi = montarControl({ codigo: "12345", foco: 5 });
  casi.control.tecla(5, tecla("6"));
  assert.deepEqual(casi.registro.completos, ["123456"]);
  const aMedias = montarControl({ codigo: "12", foco: 2 });
  aMedias.control.tecla(2, tecla("3"));
  assert.deepEqual(aMedias.registro.completos, [], "con 3 de 6 no está completo");
  const lleno = montarControl({ codigo: "123456", foco: 5 });
  lleno.control.tecla(5, tecla("6"));
  assert.deepEqual(lleno.registro.completos, [], "sin cambio no se vuelve a avisar");
});

test("Retroceso: en una vacía borra la anterior y va a ella; con dígito lo borra y se queda", () => {
  const vacia = montarControl({ codigo: "123", foco: 3 });
  const evento = tecla("Backspace");
  vacia.control.tecla(3, evento);
  assert.equal(evento.prevenido, true);
  assert.deepEqual(vacia.registro.cambios, ["12"]);
  assert.equal(vacia.registro.foco, 2);
  const conDigito = montarControl({ codigo: "123", foco: 1 });
  conDigito.control.tecla(1, tecla("Backspace"));
  assert.deepEqual(conDigito.registro.cambios, ["13"]);
  assert.equal(conDigito.registro.foco, 1);
});

test("Supr borra el dígito de la casilla; en una vacía no borra nada", () => {
  const conDigito = montarControl({ codigo: "123", foco: 1 });
  conDigito.control.tecla(1, tecla("Delete"));
  assert.deepEqual(conDigito.registro.cambios, ["13"]);
  const vacia = montarControl({ codigo: "123", foco: 3 });
  const evento = tecla("Delete");
  vacia.control.tecla(3, evento);
  assert.equal(evento.prevenido, true);
  assert.deepEqual(vacia.registro.cambios, []);
  assert.equal(vacia.registro.foco, 3);
});

test("←/→, Inicio y Fin mueven el foco sin cambiar el código ni pasar de la primera vacía", () => {
  const casos = [
    { codigo: "123", desde: 2, key: "ArrowLeft", foco: 1 },
    { codigo: "123", desde: 2, key: "ArrowRight", foco: 3 },
    { codigo: "123", desde: 3, key: "ArrowRight", foco: 3 },
    { codigo: "123", desde: 0, key: "ArrowLeft", foco: 0 },
    { codigo: "123", desde: 3, key: "Home", foco: 0 },
    { codigo: "12", desde: 0, key: "End", foco: 2 },
    { codigo: "123456", desde: 0, key: "End", foco: 5 },
  ];
  for (const { codigo, desde, key, foco } of casos) {
    const { control, registro } = montarControl({ codigo, foco: desde });
    const evento = tecla(key);
    control.tecla(desde, evento);
    assert.equal(evento.prevenido, true, key);
    assert.deepEqual(registro.cambios, [], key);
    assert.equal(registro.foco, foco, `${key} desde ${desde} en «${codigo}»`);
  }
});

test("pegar reparte el texto desde la casilla, sin que el navegador lo escriba", () => {
  const { control, registro } = montarControl({ codigo: "", foco: 2 });
  const formatos = [];
  const evento = { prevenido: false, preventDefault: () => (evento.prevenido = true), clipboardData: { getData: (f) => (formatos.push(f), " 123-456 ") } };
  control.pegado(2, evento);
  assert.equal(evento.prevenido, true);
  assert.deepEqual(formatos, ["text"]);
  assert.deepEqual(registro.cambios, ["123456"]);
  assert.deepEqual(registro.completos, ["123456"]);
  assert.equal(registro.foco, 5);
});

test("onChange: el autocompletado llena todo, el valor vacío es un retroceso y teclear sobre un dígito lo reemplaza", () => {
  const autocompletado = montarControl({ codigo: "", foco: 0 });
  autocompletado.control.cambio(0, "123456", 6);
  assert.deepEqual(autocompletado.registro.cambios, ["123456"]);
  assert.deepEqual(autocompletado.registro.completos, ["123456"]);
  const android = montarControl({ codigo: "12", foco: 1 });
  android.control.cambio(1, "", 0);
  assert.deepEqual(android.registro.cambios, ["1"]);
  const encima = montarControl({ codigo: "12", foco: 1 });
  encima.control.cambio(1, "25", 2);
  assert.deepEqual(encima.registro.cambios, ["15"]);
  assert.equal(encima.registro.foco, 2);
});

test("el foco del usuario (clic, Tab) en una casilla posterior salta a la primera vacía; en la suya selecciona", () => {
  const despues = montarControl({ codigo: "12", foco: null });
  despues.casillas[4].focus();
  assert.equal(despues.registro.foco, 2);
  const enLaSuya = montarControl({ codigo: "12", foco: null });
  enLaSuya.casillas[2].focus();
  assert.equal(enLaSuya.registro.foco, 2);
  assert.deepEqual(enLaSuya.registro.seleccionadas, [2]);
});

test("el componente pasa los eventos de cada casilla al control, con la marca de foco en un useRef", () => {
  const fuente = readFileSync(join(RAIZ, "src/components/formularios/campo-codigo.tsx"), "utf8").replaceAll("\r\n", "\n");
  assert.match(fuente, /const enfocandoDesdeElCampo = useRef\(false\);/);
  assert.match(fuente, /crearControlCodigo\(\{[^]*?\n {6}enfocandoDesdeElCampo,\n/);
  assert.match(fuente, /alCompletar: onCompleto,/);
  assert.match(fuente, /onChange=\{\(e\) => control\(\)\.cambio\(indice, e\.target\.value, e\.target\.selectionStart\)\}/);
  assert.match(fuente, /onPaste=\{\(e\) => control\(\)\.pegado\(indice, e\)\}/);
  assert.match(fuente, /onKeyDown=\{\(e\) => control\(\)\.tecla\(indice, e\)\}/);
  assert.match(fuente, /onFocus=\{\(e\) => control\(\)\.enfocada\(indice, e\.target\)\}/);
});
