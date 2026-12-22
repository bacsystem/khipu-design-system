// `Colapsable` (#123): se renderiza de verdad con react-dom/server; no hay DOM, así que el cambio de estado se
// comprueba en el elemento raíz que devuelve el componente (no usa hooks propios).
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Colapsable } = await cargarTsx("components/navegacion/colapsable");

const render = (props = {}) => renderToStaticMarkup(createElement(Colapsable, { titulo: "Más filtros", ...props }, createElement("input", { name: "serie" })));
const boton = (html) => html.match(/<button[^>]*>/)[0];
const panel = (html) => html.match(/<\/button>(<div[^>]*>)/)?.[1];

test("cerrado por defecto: el botón lo anuncia y no envía formularios", () => {
  const b = boton(render());
  assert.match(b, /type="button"/);
  assert.match(b, /aria-expanded="false"/);
  assert.match(b, /\bh-control\b/);
});

test("cerrado, el contenido sigue montado pero oculto (no pierde lo escrito)", () => {
  const html = render();
  assert.match(panel(html), /\shidden=""/);
  assert.match(html, /<input name="serie"/);
});

test("abierto: aria-controls apunta al panel, que no está oculto", () => {
  for (const props of [{ defaultAbierto: true }, { abierto: true }]) {
    const html = render(props);
    assert.match(boton(html), /aria-expanded="true"/);
    const id = boton(html).match(/aria-controls="([^"]+)"/)[1];
    assert.ok(panel(html).includes(`id="${id}"`));
    assert.doesNotMatch(panel(html), /\shidden=/);
  }
});

test("controlado: `abierto` manda sobre `defaultAbierto`", () => {
  assert.match(boton(render({ abierto: false, defaultAbierto: true })), /aria-expanded="false"/);
});

test("onCambio recibe solo el nuevo estado, y es opcional", () => {
  const llamadas = [];
  Colapsable({ titulo: "t", children: null, onCambio: (...args) => llamadas.push(args) }).props.onOpenChange(true, { reason: "trigger-press" });
  assert.deepEqual(llamadas, [[true]]);
  assert.doesNotThrow(() => Colapsable({ titulo: "t", children: null }).props.onOpenChange(false, {}));
});

test("la altura y el caret solo se animan con motion-safe", () => {
  const clases = [...render({ defaultAbierto: true }).matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(" "));
  assert.ok(clases.includes("motion-safe:transition-[height]"));
  assert.ok(clases.includes("motion-safe:transition-transform"));
  assert.ok(!clases.includes("transition-[height]") && !clases.includes("transition-transform"));
});
