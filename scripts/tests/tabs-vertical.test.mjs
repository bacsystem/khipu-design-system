import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Tabs } = await cargarTsx("components/navegacion/tabs");

const items = [
  { id: "empresa", etiqueta: "Empresa" },
  { id: "series", etiqueta: "Series", contador: 2 },
];
const paneles = { empresa: "panel empresa", series: "panel series" };
const pintar = (props = {}) => renderToStaticMarkup(h(Tabs, { items, paneles, ...props }));
const clases = (salida, role) => [...salida.matchAll(new RegExp(`<[^>]*role="${role}"[^>]*>`, "g"))].map((m) => m[0].match(/class="([^"]*)"/)[1].split(" "));

test("vertical: la lista declara aria-orientation y el indicador es lateral", () => {
  const salida = pintar({ orientacion: "vertical" });
  assert.match(salida, /role="tablist"[^>]*aria-orientation="vertical"|aria-orientation="vertical"[^>]*role="tablist"/);
  const [lista] = clases(salida, "tablist");
  assert.ok(lista.includes("flex-col"));
  assert.ok(!lista.includes("overflow-x-auto"), "la lista vertical no se desplaza a lo ancho");
  for (const tab of clases(salida, "tab")) {
    for (const clase of ["w-full", "h-auto", "min-h-10", "whitespace-normal"]) assert.ok(tab.includes(clase), clase);
    assert.ok(!tab.includes("h-10") && !tab.includes("whitespace-nowrap"), "una etiqueta larga parte, no se recorta");
    assert.ok(tab.includes("focus-visible:outline-2"));
  }
});

test("vertical: la deshabilitada se atenúa (base-ui no pone `disabled`) y el contador no se parte", () => {
  const salida = renderToStaticMarkup(h(Tabs, { items: [...items, { id: "x", etiqueta: "Extra", disabled: true }], orientacion: "vertical" }));
  assert.match(salida, /data-disabled=""/);
  for (const tab of clases(salida, "tab")) assert.ok(tab.includes("data-disabled:opacity-50") && tab.includes("data-disabled:cursor-not-allowed") && tab.includes("data-disabled:not-data-active:hover:text-muted-foreground!"));
  assert.match(salida, /<span class="[^"]*ml-auto shrink-0 whitespace-nowrap[^"]*">2</);
});

test("vertical: estilo=segmentado no cambia nada (la lista es siempre la de línea)", () => {
  assert.equal(pintar({ orientacion: "vertical", estilo: "segmentado" }), pintar({ orientacion: "vertical" }));
});

test("vertical con paneles: dos columnas solo por ancho del contenedor; por debajo, lista arriba", () => {
  const salida = pintar({ orientacion: "vertical" });
  assert.match(salida, /^<div[^>]*class="[^"]*@container\/tabs w-full/);
  assert.match(salida, /grid-cols-\[minmax\(0,1fr\)\][^"]*@xl\/tabs:grid-cols-\[14rem_minmax\(0,1fr\)\]/);
  const [panel] = clases(salida, "tabpanel");
  for (const clase of ["min-w-0", "pt-4", "@xl/tabs:pt-0", "@xl/tabs:col-start-2", "focus-visible:outline-2"]) assert.ok(panel.includes(clase), clase);
});

test("vertical en tira sola: sin paneles no hay rejilla ni contenedor de consultas", () => {
  const salida = renderToStaticMarkup(h(Tabs, { items, orientacion: "vertical", controla: "region" }));
  assert.match(salida, /aria-orientation="vertical"/);
  assert.doesNotMatch(salida, /@container|grid-cols|role="tabpanel"/);
});

test("por defecto horizontal: la prop explícita pinta lo mismo y no aparece nada de la vertical", () => {
  for (const estilo of ["linea", "segmentado"]) {
    const salida = pintar({ estilo });
    assert.equal(pintar({ estilo, orientacion: "horizontal" }), salida);
    assert.doesNotMatch(salida, /aria-orientation|data-orientation="vertical"|@container|flex-col|ml-auto/);
  }
});
