// Prioridad de columnas en Table (bacsystem/khipu#889): una columna secundaria (`visibleDesde`) se oculta mientras la tabla mida menos que su escalón, medido por container query
// sobre el contenedor de la tabla; `DatoPlegado` repite su dato en otra celda solo mientras la columna no se ve. Los dos mapas tienen que usar el mismo umbral por escalón, o
// el dato desaparece de los dos lugares (o se ve dos veces) en la franja entre ambos.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Table, TableBody, TableRow, TableHead, TableCell, DatoPlegado } = await cargarTsx("components/ui/table");

const ESCALONES = { sm: "30rem", md: "40rem", lg: "50rem", xl: "60rem" };
const clases = (html, slot) => html.match(new RegExp(`data-slot="${slot}"[^>]*class="([^"]*)"`))?.[1]?.split(/\s+/) ?? [];
const cabecera = (props) => renderToStaticMarkup(h("table", null, h("thead", null, h("tr", null, h(TableHead, props, "Fecha")))));
const celda = (props) => renderToStaticMarkup(h("table", null, h("tbody", null, h("tr", null, h(TableCell, props, "x")))));
const plegado = (props) => renderToStaticMarkup(h(DatoPlegado, props, "dato"));

test("el contenedor de la tabla es el container query con nombre `tabla`", () => {
  const html = renderToStaticMarkup(h(Table, null, h(TableBody, null, h(TableRow, null, h(TableCell, null, "x")))));
  const contenedor = clases(html, "table-container");
  assert.ok(contenedor.includes("@container/tabla"), contenedor.join(" "));
  assert.ok(contenedor.includes("overflow-x-auto"), "lo que no quepa ni así se sigue desplazando dentro del contenedor");
});

test("sin visibleDesde la cabecera y la celda se ven a cualquier ancho", () => {
  for (const html of [cabecera({}), celda({})]) {
    const c = html.match(/class="([^"]*)"/)[1].split(/\s+/);
    assert.ok(!c.includes("hidden"), c.join(" "));
    assert.ok(!c.some((x) => x.includes("/tabla:")), c.join(" "));
  }
});

for (const [escalon, ancho] of Object.entries(ESCALONES)) {
  test(`visibleDesde="${escalon}": cabecera y celda ocultas bajo ${ancho} de tabla y visibles como celda desde ahí`, () => {
    for (const [slot, html] of [["table-head", cabecera({ visibleDesde: escalon })], ["table-cell", celda({ visibleDesde: escalon })]]) {
      const c = clases(html, slot);
      assert.ok(c.includes("hidden"), `${slot}: ${c.join(" ")}`);
      assert.ok(c.includes(`@min-[${ancho}]/tabla:table-cell`), `${slot}: ${c.join(" ")}`);
    }
  });

  test(`DatoPlegado desde="${escalon}": se ve bajo ${ancho} y se oculta en el mismo umbral en que aparece su columna`, () => {
    const c = clases(plegado({ desde: escalon }), "dato-plegado");
    assert.ok(c.includes("block"), c.join(" "));
    assert.ok(!c.includes("hidden"), "visible por defecto (tabla angosta)");
    assert.ok(c.includes(`@min-[${ancho}]/tabla:hidden`), c.join(" "));
  });
}

test("las clases del consumidor se conservan junto a las de visibilidad", () => {
  const c = clases(celda({ visibleDesde: "md", className: "px-4 font-mono" }), "table-cell");
  assert.ok(c.includes("px-4") && c.includes("font-mono") && c.includes("hidden"), c.join(" "));
  const d = clases(plegado({ desde: "lg", className: "font-mono text-etiqueta" }), "dato-plegado");
  assert.ok(d.includes("font-mono") && d.includes("@min-[50rem]/tabla:hidden"), d.join(" "));
});

test("ConfirmacionEnLinea: la pregunta y los botones bajan de línea en una columna angosta (la fuente: la confirmación solo se ve tras pulsar)", () => {
  const fuente = readFileSync(fileURLToPath(new URL("../../src/components/patrones/confirmacion-en-linea.tsx", import.meta.url)), "utf8");
  const confirmar = fuente.match(/<m\.div key="confirmar"[^>]*className="([^"]*)"/)?.[1]?.split(/\s+/) ?? [];
  assert.ok(confirmar.includes("flex-wrap"), confirmar.join(" "));
  assert.ok(confirmar.includes("justify-end"), "alineada a la derecha, junto a las demás acciones");
});
