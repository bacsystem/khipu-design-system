// `Colapsable` (#123): se renderiza de verdad con react-dom/server; no hay DOM, así que el cambio de estado se
// comprueba en el elemento raíz que devuelve el componente. El foco al cerrar se prueba en la función pura.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Colapsable } = await cargarTsx("components/navegacion/colapsable");
const { devolverFocoAlCerrar } = await cargarTsx("lib/navegacion");

// Los hooks exigen estar dentro de un render: se captura el elemento raíz desde un componente sonda.
function raiz(props) {
  let elemento;
  renderToStaticMarkup(createElement(() => ((elemento = Colapsable({ titulo: "t", children: null, ...props })), null)));
  return elemento;
}

const render = (props = {}) => renderToStaticMarkup(createElement(Colapsable, { titulo: "Más filtros", ...props }, createElement("input", { name: "serie" })));
const boton = (html) => html.match(/<button[^>]*>/)[0];
const panel = (html) => html.match(/<\/button>(<div[^>]*>)/)?.[1];

test("cerrado por defecto: el botón lo anuncia y no envía formularios", () => {
  const b = boton(render());
  assert.match(b, /type="button"/);
  assert.match(b, /aria-expanded="false"/);
  assert.match(b, /\bh-control\b/);
  assert.match(b, /focus-visible:outline-2/);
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
  raiz({ onCambio: (...args) => llamadas.push(args) }).props.onOpenChange(true, { reason: "trigger-press" });
  assert.deepEqual(llamadas, [[true]]);
  assert.doesNotThrow(() => raiz({}).props.onOpenChange(false, {}));
});

test("la altura y el caret solo se animan con motion-safe", () => {
  const clases = [...render({ defaultAbierto: true }).matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(" "));
  assert.ok(clases.includes("motion-safe:transition-[height]"));
  assert.ok(clases.includes("motion-safe:transition-transform"));
  assert.ok(!clases.includes("transition-[height]") && !clases.includes("transition-transform"));
});

test("las tres transiciones usan la curva de salida", () => {
  const clases = [...render({ defaultAbierto: true }).matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(" "));
  assert.equal(clases.filter((c) => c === "ease-salida").length, 1); // colores del disparador
  assert.equal(clases.filter((c) => c === "motion-safe:ease-salida").length, 2); // caret y altura
});

test("al cerrar con el foco dentro, vuelve al disparador; si no, no se mueve", (t) => {
  const dentro = {};
  const panel = { contains: (nodo) => nodo === dentro };
  const caso = (abierto, activo, p = panel) => {
    globalThis.document = { activeElement: activo };
    let enfocado = 0;
    devolverFocoAlCerrar(abierto, p, { focus: () => enfocado++ });
    return enfocado;
  };
  t.after(() => delete globalThis.document);
  assert.equal(caso(false, dentro), 1);
  assert.equal(caso(false, {}), 0); // el foco está fuera
  assert.equal(caso(true, dentro), 0);
  assert.equal(caso(undefined, dentro), 0); // no controlado
  assert.equal(caso(false, dentro, null), 0);
});

// Sin DOM no corren los efectos (#69): al menos, que el componente siga conectando la función con sus dos refs.
test("el componente llama a devolverFocoAlCerrar cuando cambia `abierto`", () => {
  const fuente = readFileSync(new URL("../../src/components/navegacion/colapsable.tsx", import.meta.url), "utf8");
  assert.ok(fuente.includes("useLayoutEffect(() => devolverFocoAlCerrar(abierto, panel.current, disparador.current), [abierto]);"));
  assert.match(fuente, /Trigger ref=\{disparador\}/);
  assert.match(fuente, /Panel ref=\{panel\}/);
});
