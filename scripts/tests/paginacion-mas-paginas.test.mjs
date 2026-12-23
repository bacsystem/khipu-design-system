import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { PaginationEllipsis } = await cargarTsx("components/ui/pagination");

/** Las etiquetas de apertura de los nodos que contienen a `texto`, él incluido. */
function contenedores(html, texto) {
  const abiertas = [];
  for (const [trozo, cierre, apertura, autocierre] of html.matchAll(/<(\/)?([a-z]+)[^>]*?(\/)?>|[^<]+/g)) {
    if (trozo === texto) return abiertas;
    if (cierre) abiertas.pop();
    else if (apertura && !autocierre) abiertas.push(trozo);
  }
  assert.fail(`no está el texto «${texto}»: ${html}`);
}

test("el texto del «…» no está dentro de un nodo aria-hidden y va solo para lectores de pantalla", () => {
  const html = renderToStaticMarkup(h(PaginationEllipsis));
  const nodos = contenedores(html, "Más páginas");
  assert.equal(nodos.length, 2);
  for (const nodo of nodos) assert.doesNotMatch(nodo, /aria-hidden/);
  assert.match(nodos.at(-1), /class="sr-only"/);
  assert.equal(html.split("Más páginas").length, 2, "se anuncia una sola vez");
});

test("el icono del «…» es decorativo", () => {
  const [icono] = renderToStaticMarkup(h(PaginationEllipsis)).match(/<svg[^>]*>/);
  assert.match(icono, /aria-hidden="true"/);
});

test("etiqueta traduce el texto del «…» y no llega al DOM como atributo", () => {
  const html = renderToStaticMarkup(h(PaginationEllipsis, { etiqueta: "More pages" }));
  assert.equal(contenedores(html, "More pages").length, 2);
  assert.doesNotMatch(html, /Más páginas|etiqueta=/);
});
