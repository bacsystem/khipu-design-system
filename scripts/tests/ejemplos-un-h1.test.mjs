// Cada página de ejemplo, dentro de su layout (la `TopBar` pone el `h1`), tiene un solo `h1` (#350).
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { default: Layout } = await cargarTsx("app/ejemplos/layout");
const RUTAS = readdirSync("src/app/ejemplos", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

/** El título visible de cada página: su primer encabezado después del `h1`. */
const TITULOS = { facturacion: "Documentos", series: "Series" };

test("se revisan las páginas de ejemplo que hay", () => {
  assert.deepEqual(RUTAS.sort(), Object.keys(TITULOS).sort());
});

for (const ruta of RUTAS) {
  test(`/ejemplos/${ruta} tiene un solo h1, el de la barra superior`, async () => {
    const { default: Pagina } = await cargarTsx(`app/ejemplos/${ruta}/page`);
    const html = renderToStaticMarkup(createElement(PathnameContext.Provider, { value: `/ejemplos/${ruta}` }, createElement(Layout, null, createElement(Pagina))));
    const titulos = [...html.matchAll(/<h([1-6])[^>]*>(.*?)<\/h\1>/g)];
    assert.equal(titulos.filter(([, nivel]) => nivel === "1").length, 1);
    // El primer encabezado del contenido es el título de la página, como h2: sin saltos de nivel.
    const contenido = titulos.filter(([, nivel]) => nivel !== "1");
    assert.deepEqual(contenido[0]?.slice(1), ["2", TITULOS[ruta]]);
  });
}
