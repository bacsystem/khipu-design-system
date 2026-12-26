// Las páginas de Botones y acciones y de Contenido (#323): existen, se renderizan y no muestran datos de facturación.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const COMPONENTES = "src/app/(docs)/componentes";
const { CATALOGO, buscarEntrada } = await cargarTsx("app/_docs/catalogo");

const SLUGS = [...CATALOGO.find((g) => g.id === "botones").entradas.map((e) => e.slug), "card", "separador", "scroll-area", "avatar"];
/** Palabras del producto del que salió el kit: la demo es agnóstica de dominio. */
const FACTURACION = /SUNAT|\bRUC\b|\bDNI\b|comprobante|factura|boleta|\bCDR\b|\b[FB]00\d\b|S\/ /i;

test("cada página de Botones y acciones y de Contenido se renderiza con su título y sus variantes", async () => {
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
