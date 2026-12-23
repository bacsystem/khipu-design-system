// El «…» de `PieTabla` (#178): decorativo para la vista, «Más páginas» para el lector de pantalla.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { PieTabla } = await cargarTsx("components/patrones/pie-tabla");

// Página 12 de 24: un separador a cada lado.
const pintar = (props = {}) => renderToStaticMarkup(createElement(PieTabla, { desde: 111, hasta: 120, total: 240, unidad: "filas", porPagina: 10, pagina: 12, ultimaPagina: 24, onPagina: () => {}, ...props }));
const separadores = (html) => [...html.matchAll(/<span class="px-1 [^"]*">(<span[^>]*>[^<]*<\/span>)(<span[^>]*>[^<]*<\/span>)<\/span>/g)].map((m) => [m[1], m[2]]);
const SEPARADOR = (texto) => ['<span aria-hidden="true">…</span>', `<span class="sr-only">${texto}</span>`];

test("cada separador oculta el «…» al lector y dice «Más páginas» una vez", () => {
  const html = pintar();
  assert.deepEqual(separadores(html), [SEPARADOR("Más páginas"), SEPARADOR("Más páginas")]);
  assert.equal(html.split("…").length, 3, "no queda ningún «…» suelto");
  assert.equal(html.split("Más páginas").length, 3);
});

test("el texto se cambia con `textos.masPaginas`; si llega `undefined`, queda el de por defecto", () => {
  assert.deepEqual(separadores(pintar({ textos: { masPaginas: "More pages" } })), [SEPARADOR("More pages"), SEPARADOR("More pages")]);
  assert.deepEqual(separadores(pintar({ textos: { masPaginas: undefined } })), [SEPARADOR("Más páginas"), SEPARADOR("Más páginas")]);
});
