// Burbuja y BurbujaCharla: la secuencia (pura) de la charla y lo que pinta el servidor. La secuencia se prueba paso a paso:
// arranca quieta en la primera frase, piensa la siguiente, la escribe letra a letra, se queda quieta y vuelve al principio;
// saltar va a la siguiente pensando (o completa sin animación). El HTML del servidor trae la primera frase completa, sin
// puntos ni cursor, con la región viva cortés que solo lleva la frase entera.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Burbuja, BurbujaCharla } = await cargarTsx("components/patrones/burbuja");
const { esperaCharla, estadoInicialCharla, saltarCharla, siguienteCharla, textoCharla } = await cargarTsx("lib/charla");
const { CHARLA } = await cargarTsx("lib/movimiento");

const FRASES = ["¡Hola!", "Sí"];

function recorrer(frases, pasos) {
  let estado = estadoInicialCharla(frases);
  const fotos = [{ fase: estado.fase, texto: textoCharla(frases, estado), espera: esperaCharla(estado, CHARLA) }];
  for (let i = 0; i < pasos; i++) {
    estado = siguienteCharla(frases, estado);
    fotos.push({ fase: estado.fase, texto: textoCharla(frases, estado), espera: esperaCharla(estado, CHARLA) });
  }
  return fotos;
}

test("la cadencia por defecto es la del diseño: piensa 1,3 s, 38 ms por letra y 2,8 s de pausa", () => {
  assert.deepEqual({ ...CHARLA }, { pensar: 1300, letra: 38, pausa: 2800, puntos: 150 });
});

test("arranca con la primera frase completa y quieta, y espera la pausa", () => {
  assert.deepEqual(recorrer(FRASES, 0)[0], { fase: "quieta", texto: "¡Hola!", espera: CHARLA.pausa });
});

test("de quieta piensa la frase siguiente, la escribe letra a letra y se queda quieta; luego vuelve a la primera", () => {
  const fotos = recorrer(FRASES, 12);
  assert.deepEqual(
    fotos.map((f) => `${f.fase}:${f.texto}`),
    ["quieta:¡Hola!", "pensando:", "escribiendo:S", "escribiendo:Sí", "quieta:Sí", "pensando:", "escribiendo:¡", "escribiendo:¡H", "escribiendo:¡Ho", "escribiendo:¡Hol", "escribiendo:¡Hola", "escribiendo:¡Hola!", "quieta:¡Hola!"],
  );
  assert.deepEqual([...new Set(fotos.filter((f) => f.fase === "pensando").map((f) => f.espera))], [CHARLA.pensar]);
  assert.deepEqual([...new Set(fotos.filter((f) => f.fase === "escribiendo").map((f) => f.espera))], [CHARLA.letra]);
});

test("corta por letras, no por unidades UTF-16", () => {
  const frases = ["a", "🎖️ok"];
  const estado = siguienteCharla(frases, siguienteCharla(frases, estadoInicialCharla(frases)));
  assert.equal(textoCharla(frases, estado), "🎖");
});

test("saltar va a la frase siguiente: pensando con animación, completa y quieta sin ella", () => {
  const inicio = estadoInicialCharla(FRASES);
  assert.deepEqual(saltarCharla(FRASES, inicio, true), { frase: 1, fase: "pensando", largo: 0 });
  assert.deepEqual(saltarCharla(FRASES, inicio, false), { frase: 1, fase: "quieta", largo: 2 });
  assert.deepEqual(saltarCharla(FRASES, { frase: 1, fase: "escribiendo", largo: 1 }, false), { frase: 0, fase: "quieta", largo: 6 });
});

test("el servidor pinta la primera frase completa, sin puntos ni cursor, y la región viva cortés con la frase entera", () => {
  const html = renderToStaticMarkup(createElement(BurbujaCharla, { frases: FRASES, icono: createElement("i", { id: "foco" }) }));
  assert.match(html, /<span aria-hidden="true">¡Hola!<\/span>/);
  assert.match(html, /<span class="sr-only" aria-live="polite">¡Hola!<\/span>/);
  assert.doesNotMatch(html, /animate-pulse|animate-caret-blink|id="foco"/);
});

test("Burbuja: el diálogo tiene la esquina de la cola casi recta; el pensamiento es redondo, con dos burbujitas decorativas", () => {
  const dialogo = renderToStaticMarkup(createElement(Burbuja, { cola: "inicio" }, "Hola"));
  assert.match(dialogo, /rounded-bl-sm/);
  assert.doesNotMatch(dialogo, /data-pensando/);
  const nube = renderToStaticMarkup(createElement(Burbuja, { pensando: true, cola: "fin" }, "…"));
  assert.match(nube, /data-pensando="true"/);
  assert.match(nube, /rounded-full px-5/);
  assert.equal(nube.match(/<span aria-hidden="true" class="absolute rounded-full/g)?.length, 2);
  assert.match(nube, /-right-3\.5/);
});
