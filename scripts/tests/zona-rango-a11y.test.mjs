import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #237: nombres y foco de `ZonaArchivos` y `EntradaRangoFechas`.
const { Campo } = await cargarTsx("components/formularios/campo");
const { ZonaArchivos } = await cargarTsx("components/formularios/zona-archivos");
const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
const { FOCO } = await cargarTsx("lib/estilos");

const archivo = { name: "a.csv", size: 1 };
const zona = (p) => h(ZonaArchivos, { id: "x", archivo: null, onCambio() {}, ...p });
const enCampo = (hijo) => renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "Adjunto" }, hijo));

test("ZonaArchivos con archivo: el label del Campo apunta a un grupo que él nombra", () => {
  const html = enCampo(zona({ archivo }));
  const caja = html.match(/<div[^>]* id="x"[^>]*>/)?.[0];
  assert.ok(caja, "el `for` tiene destino");
  assert.match(caja, /role="group"/);
  assert.match(caja, /aria-labelledby="x-etiqueta"/);
});

test("ZonaArchivos con archivo y sin Campo: el id sigue ahí, sin rol ni etiqueta inventados", () => {
  const html = renderToStaticMarkup(zona({ archivo }));
  assert.match(html, /^<div class="[^"]*" id="x">/);
});

test("ZonaArchivos vacía: la zona pinta el anillo de FOCO cuando el input tiene el foco de teclado", () => {
  const clases = renderToStaticMarkup(zona({})).match(/^<label[^>]* class="([^"]*)"/)[1].split(" ");
  for (const c of FOCO.split(" ").filter((c) => c.startsWith("focus-visible:"))) {
    assert.ok(clases.includes(c.replace("focus-visible:", "has-[input:focus-visible]:")), c);
  }
});

test("EntradaRangoFechas: cada fecha tiene su nombre, y se puede traducir", () => {
  const nombres = (p) => [...renderToStaticMarkup(h(EntradaRangoFechas, { valor: {}, onCambio() {}, ...p })).matchAll(/<span class="sr-only">([^<]*)(?:<!-- -->)?: <\/span>/g)].map((m) => m[1]);
  assert.deepEqual(nombres({}), ["Fecha de inicio", "Fecha de fin"]);
  assert.deepEqual(nombres({ etiquetaDesde: "From", etiquetaHasta: "To" }), ["From", "To"]);
});
