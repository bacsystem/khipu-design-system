// `Acordeon` (#163): movimiento y foco iguales que `Colapsable`. Sin DOM (#69): se comprueban las clases del render de servidor.
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Acordeon } = await cargarTsx("components/navegacion/acordeon");
const { FOCO } = await cargarTsx("lib/estilos");

const html = renderToStaticMarkup(createElement(Acordeon, { items: [{ id: "a", titulo: "Uno", contenido: "Contenido uno" }], defaultAbiertos: ["a"] }));
const clases = (patron) => html.match(patron)[1].split(" ");
const disparador = clases(/<button[^>]*class="([^"]*)"/);
const caret = clases(/<svg[^>]*class="([^"]*)"/);
const panel = clases(/<div[^>]*class="([^"]*--accordion-panel-height[^"]*)"/);

test("el disparador lleva la receta FOCO completa y redondea como la tarjeta", () => {
  for (const clase of [...FOCO.split(" "), "rounded-[14px]"]) assert.ok(disparador.includes(clase), clase);
  assert.ok(!disparador.includes("focus-visible:ring-acento/55"));
});

test("la altura y el caret se animan con motion-safe, --duracion-media y ease-salida", () => {
  for (const [nombre, lista, transicion] of [["panel", panel, "transition-[height]"], ["caret", caret, "transition-transform"]]) {
    for (const clase of [transicion, "duration-(--duracion-media)", "ease-salida"]) assert.ok(lista.includes(`motion-safe:${clase}`), `${nombre}: motion-safe:${clase}`);
    assert.deepEqual(lista.filter((c) => /^(transition|duration|ease)/.test(c)), [], `${nombre} no anima sin motion-safe`);
  }
});

test("el panel sigue partiendo de altura 0 al abrir y al cerrar", () => {
  for (const clase of ["h-(--accordion-panel-height)", "overflow-hidden", "data-starting-style:h-0", "data-ending-style:h-0"]) assert.ok(panel.includes(clase), clase);
});
