// Burbuja y BurbujaCharla: la secuencia (pura) de la charla y lo que pinta el servidor. La secuencia se prueba paso a paso:
// arranca quieta en la primera frase, piensa la siguiente, la escribe letra a letra, se queda quieta y vuelve al principio;
// saltar va a la siguiente pensando (o completa sin animación) y da otra tanda. La charla se detiene tras `vueltas` vueltas,
// fuera de pantalla, con la página oculta y con `pausada`; `tiempos` en undefined no pisa la cadencia. La región viva solo
// cambia con un salto y siempre lleva una frase entera (también mientras escribe: se prueba con `VistaCharla`). El HTML del
// servidor trae la primera frase completa, sin puntos ni cursor.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Burbuja, BurbujaCharla, VistaCharla } = await cargarTsx("components/patrones/burbuja");
const { anuncioCharla, charlaCorre, esperaCharla, estadoInicialCharla, saltarCharla, siguienteCharla, textoCharla, tiemposCharla } = await cargarTsx("lib/charla");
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

test("saltar va a la frase siguiente: pensando con animación, completa y quieta sin ella; reinicia la cuenta de frases", () => {
  const inicio = estadoInicialCharla(FRASES);
  assert.deepEqual(inicio, { frase: 0, fase: "quieta", largo: 6, dichas: 1, anuncio: 0, anunciar: false });
  assert.deepEqual(saltarCharla(FRASES, inicio, true), { frase: 1, fase: "pensando", largo: 0, dichas: 0, anuncio: 0, anunciar: true });
  assert.deepEqual(saltarCharla(FRASES, inicio, false), { frase: 1, fase: "quieta", largo: 2, dichas: 1, anuncio: 1, anunciar: false });
  const escribiendo = { frase: 1, fase: "escribiendo", largo: 1, dichas: 3, anuncio: 0, anunciar: false };
  assert.deepEqual(saltarCharla(FRASES, escribiendo, false), { frase: 0, fase: "quieta", largo: 6, dichas: 1, anuncio: 0, anunciar: false });
});

test("tiempos: una clave en undefined (o que no es un número válido) no pisa la cadencia por defecto", () => {
  assert.deepEqual(tiemposCharla(), { ...CHARLA });
  assert.deepEqual(tiemposCharla({ pausa: undefined, letra: 10 }), { ...CHARLA, letra: 10 });
  assert.deepEqual(tiemposCharla({ pensar: Number.NaN, puntos: -1, letra: 0 }), { ...CHARLA, letra: 0 });
  assert.ok(Number.isFinite(esperaCharla(estadoInicialCharla(FRASES), tiemposCharla({ pausa: undefined }))));
});

test("la charla da `vueltas` vueltas y se detiene quieta en la frase con que empezó; un salto le da otra tanda", () => {
  const corre = (estado, vueltas) => charlaCorre(FRASES, estado, { animar: true, enPantalla: true, visible: true, pausada: false, vueltas });
  let estado = estadoInicialCharla(FRASES);
  const fases = [];
  for (let i = 0; i < 100 && corre(estado, 1); i++) {
    estado = siguienteCharla(FRASES, estado);
    fases.push(`${estado.fase}:${textoCharla(FRASES, estado)}`);
  }
  assert.equal(fases.at(-1), "quieta:¡Hola!");
  assert.equal(fases.filter((f) => f.startsWith("quieta")).length, FRASES.length);
  assert.equal(corre(estado, 1), false);
  assert.equal(corre(estado, 2), true);
  assert.equal(corre(saltarCharla(FRASES, estado, true), 1), true);
  assert.equal(corre(estado, Number.POSITIVE_INFINITY), true);
});

test("la charla se pausa fuera de pantalla, con la página oculta, con `pausada` y sin animación", () => {
  const estado = estadoInicialCharla(FRASES);
  const base = { animar: true, enPantalla: true, visible: true, pausada: false, vueltas: 1 };
  assert.equal(charlaCorre(FRASES, estado, base), true);
  assert.equal(charlaCorre(FRASES, estado, { ...base, enPantalla: false }), false);
  assert.equal(charlaCorre(FRASES, estado, { ...base, visible: false }), false);
  assert.equal(charlaCorre(FRASES, estado, { ...base, pausada: true }), false);
  assert.equal(charlaCorre(FRASES, estado, { ...base, animar: false }), false);
  assert.equal(charlaCorre([], estado, base), false);
});

test("la región viva no cambia con la charla sola: solo anuncia la frase a la que se salta, cuando queda completa", () => {
  let estado = estadoInicialCharla(FRASES);
  const anuncios = new Set([anuncioCharla(FRASES, estado)]);
  for (let i = 0; i < 30; i++) {
    estado = siguienteCharla(FRASES, estado);
    anuncios.add(anuncioCharla(FRASES, estado));
  }
  assert.deepEqual([...anuncios], ["¡Hola!"]);
  estado = saltarCharla(FRASES, estadoInicialCharla(FRASES), true);
  const trasSalto = [anuncioCharla(FRASES, estado)];
  while (estado.fase !== "quieta") {
    estado = siguienteCharla(FRASES, estado);
    trasSalto.push(anuncioCharla(FRASES, estado));
  }
  assert.deepEqual(trasSalto, ["¡Hola!", "¡Hola!", "¡Hola!", "Sí"]);
  assert.equal(anuncioCharla(FRASES, saltarCharla(FRASES, estadoInicialCharla(FRASES), false)), "Sí");
});

test("el servidor pinta la primera frase completa, sin puntos ni cursor, y la región viva cortés con la frase entera", () => {
  const html = renderToStaticMarkup(createElement(BurbujaCharla, { frases: FRASES, icono: createElement("i", { id: "foco" }) }));
  assert.match(html, /<span aria-hidden="true">¡Hola!<\/span>/);
  assert.match(html, /<span class="sr-only" aria-live="polite">¡Hola!<\/span>/);
  assert.doesNotMatch(html, /animate-pulse|animate-caret-blink|id="foco"/);
});

test("mientras escribe, la región viva lleva la frase anunciada entera, nunca las letras sueltas", () => {
  const estado = { frase: 0, fase: "escribiendo", largo: 2, dichas: 1, anuncio: 0, anunciar: false };
  const html = renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado }));
  assert.match(html, /<span aria-hidden="true">¡H<span class="[^"]*animate-caret-blink/);
  assert.match(html, /<span class="sr-only" aria-live="polite">¡Hola!<\/span>/);
  const pensando = renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado: { ...estado, frase: 1, fase: "pensando", largo: 0 } }));
  assert.match(pensando, /<span class="sr-only" aria-live="polite">¡Hola!<\/span>/);
});

test("pausada a medio camino, ni los puntos ni el cursor siguen animados", () => {
  const escribiendo = { frase: 0, fase: "escribiendo", largo: 2, dichas: 1, anuncio: 0, anunciar: false };
  const pensando = { ...escribiendo, frase: 1, fase: "pensando", largo: 0 };
  assert.match(renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado: pensando })), /animate-pulse/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado: pensando, pausada: true })), /animate-/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado: escribiendo, pausada: true })), /animate-/);
});

test("los puntos se desfasan `puntos` ms (el de `tiempos`, o `CHARLA.puntos`)", () => {
  const pensando = { frase: 1, fase: "pensando", largo: 0, dichas: 1, anuncio: 0, anunciar: false };
  assert.match(renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado: pensando })), new RegExp(`animation-delay:${2 * CHARLA.puntos}ms`));
  assert.match(renderToStaticMarkup(createElement(VistaCharla, { frases: FRASES, estado: pensando, puntos: 200 })), /animation-delay:400ms/);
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
