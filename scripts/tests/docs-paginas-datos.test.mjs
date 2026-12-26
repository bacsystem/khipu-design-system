// Las páginas de Datos y de las superposiciones de `ui/` (#323): existen, se renderizan y no muestran datos de facturación.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";
import { codigoDe, faltantes } from "./snippets-docs.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const COMPONENTES = "src/app/(docs)/componentes";
const { CATALOGO, buscarEntrada } = await cargarTsx("app/_docs/catalogo");

const SLUGS = [...CATALOGO.find((g) => g.id === "datos").entradas.map((e) => e.slug), "dialog", "drawer", "sheet", "popover", "hover-card", "menu"];
/** Palabras del producto del que salió el kit: la demo es agnóstica de dominio. */
const FACTURACION = /SUNAT|\bRUC\b|\bDNI\b|comprobante|factura|boleta|\bCDR\b|\b[FB]00\d\b|S\/ /i;

test("cada página de Datos y de superposiciones se renderiza con su título y sus variantes", async () => {
  assert.equal(SLUGS.length, 15);
  for (const slug of SLUGS) {
    const { default: Pagina } = await cargarTsx(`app/(docs)/componentes/${slug}/page`);
    const html = renderToStaticMarkup(createElement(Pagina));
    assert.ok(html.includes(`>${buscarEntrada(slug).entrada.titulo}</h1>`), slug);
    assert.match(html, /<h2[\s>]/, `${slug}: sin variantes`);
    assert.doesNotMatch(html, FACTURACION, slug);
  }
});

test("ninguna fuente de esas páginas menciona datos de facturación (lo que no sale en el primer render)", () => {
  for (const slug of SLUGS) {
    const carpeta = join(RAIZ, COMPONENTES, slug);
    for (const archivo of readdirSync(carpeta)) {
      assert.doesNotMatch(readFileSync(join(carpeta, archivo), "utf8"), FACTURACION, `${slug}/${archivo}`);
    }
  }
});

test("el «Código» de cada página importa lo que usa", async () => {
  for (const slug of SLUGS) {
    const codigo = codigoDe(join(RAIZ, COMPONENTES, slug, "page.tsx"));
    assert.ok(codigo, `${slug}: sin CODIGO`);
    assert.deepEqual(await faltantes(codigo), [], slug);
  }
});
