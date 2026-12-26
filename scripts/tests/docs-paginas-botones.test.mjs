// Las páginas de Botones y acciones y de Contenido (#323): existen, se renderizan y no muestran datos de facturación.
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

test("faltantes ve un componente, un icono o una receta sin importar, y un nombre que no está donde se dice", async () => {
  assert.deepEqual(await faltantes(`<Button className={BOTON_PRIMARIO}><PlusIcon /></Button>`), ["Button sin importar", "BOTON_PRIMARIO sin importar", "PlusIcon sin importar"]);
  assert.deepEqual(await faltantes(`import { Boton } from "khipu-design-system/ui/button";\n<Boton />`), ["Boton no está en khipu-design-system/ui/button"]);
  assert.deepEqual(await faltantes(`import { Button } from "khipu-design-system/ui/button";\n<Button>{process.env.NEXT_PUBLIC_ID}</Button>`), []);
  // Con alias, en el módulo se busca el nombre original y en el fragmento se usa el alias.
  assert.deepEqual(await faltantes(`import { Boton as Button } from "khipu-design-system/ui/button";\n<Button />`), ["Boton no está en khipu-design-system/ui/button"]);
  assert.deepEqual(await faltantes(`import { Button as B } from "khipu-design-system/ui/button";\n<B />`), []);
  // Imports por defecto, de espacio de nombres y de solo efectos; etiquetas con punto; imports de solo tipos.
  assert.deepEqual(await faltantes(`import React from "react";\nimport * as Iconos from "@phosphor-icons/react";\nimport "x.css";\n<Iconos.PlusIcon />`), []);
  assert.deepEqual(await faltantes(`import { Toolbar } from "khipu-design-system/ui/toolbar";\n<Toolbar.Item />`), []);
  assert.deepEqual(await faltantes(`import type { AccionFila } from "khipu-design-system/navegacion/menu-acciones";\nimport { type OpcionSegmentada } from "khipu-design-system/ui/grupo-botones";`), []);
});

test("el «Código» de cada página importa lo que usa", async () => {
  for (const slug of SLUGS) {
    const codigo = codigoDe(join(RAIZ, COMPONENTES, slug, "page.tsx"));
    assert.ok(codigo, `${slug}: sin CODIGO`);
    assert.deepEqual(await faltantes(codigo), [], slug);
  }
});
