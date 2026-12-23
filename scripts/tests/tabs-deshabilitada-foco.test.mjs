import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Tabs } = await cargarTsx("components/navegacion/tabs");

const items = [
  { id: "a", etiqueta: "Alfa" },
  { id: "b", etiqueta: "Beta", disabled: true },
];
const paneles = { a: "panel a", b: "panel b" };
const pintar = (props) => renderToStaticMarkup(h(Tabs, { items, paneles, ...props }));
const clases = (salida, role) => [...salida.matchAll(new RegExp(`<[^>]*role="${role}"[^>]*>`, "g"))].map((m) => m[0].match(/class="([^"]*)"/)[1].split(" "));

for (const estilo of ["linea", "segmentado"]) {
  test(`${estilo}: la deshabilitada se atenúa y no cambia al pasar el ratón (base-ui no pone \`disabled\`)`, () => {
    const salida = pintar({ estilo });
    const deshabilitada = salida.match(/<button[^>]*aria-disabled="true"[^>]*>/)[0];
    assert.doesNotMatch(deshabilitada, /\sdisabled=""/);
    assert.match(deshabilitada, /data-disabled=""/);
    for (const tab of clases(salida, "tab")) {
      for (const clase of ["data-disabled:opacity-50", "data-disabled:cursor-not-allowed", "data-disabled:not-data-active:hover:text-muted-foreground!"]) assert.ok(tab.includes(clase), clase);
    }
  });

  test(`${estilo}: el panel muestra el anillo de foco al llegar con Tab`, () => {
    const [panel] = clases(pintar({ estilo }), "tabpanel");
    for (const clase of ["rounded-md", "pt-4", "outline-none", "focus-visible:ring-2", "focus-visible:ring-ring/50", "focus-visible:ring-offset-2", "focus-visible:ring-offset-background"]) {
      assert.ok(panel.includes(clase), clase);
    }
  });
}
