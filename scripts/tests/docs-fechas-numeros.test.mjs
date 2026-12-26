// Las páginas de «Fechas y números» del sitio de documentación (#322): todas publicadas, se pintan y sin datos de facturación.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { CATALOGO } = await cargarTsx("app/_docs/catalogo");
const { rutasPublicadas } = await cargarTsx("app/_docs/paginas");
const entradas = CATALOGO.find((g) => g.id === "fechas").entradas;

test("cada entrada de «Fechas y números» tiene su página", () => {
  const publicadas = rutasPublicadas();
  assert.deepEqual(entradas.filter((e) => !publicadas.includes(e.href)).map((e) => e.slug), []);
});

for (const entrada of entradas) {
  test(`la página de ${entrada.titulo} se pinta con su título, su importación y sin datos de facturación`, async () => {
    const { default: Pagina } = await cargarTsx(`app/(docs)${entrada.href}/page`);
    const html = renderToStaticMarkup(createElement(Pagina));
    assert.ok(html.includes(`>${entrada.titulo}</h1>`), "título");
    assert.match(html, /khipu-design-system\/formularios\//);
    assert.doesNotMatch(html, /\bSUNAT\b|\bRUC\b|\bfactura|\bboleta|\bcomprobante|\bCDR\b/i);
  });
}
