// `GrupoBotones` (#130): una o varias opciones activas. No usa hooks: se puede llamar y disparar su `onValueChange` sin DOM.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { GrupoBotones, valoresSegunOpciones } = await cargarTsx("components/ui/grupo-botones");

const opciones = [
  { valor: "a", etiqueta: "A" },
  { valor: "b", etiqueta: "B" },
  { valor: "c", etiqueta: "C" },
];
const pintar = (props) => renderToStaticMarkup(h(GrupoBotones, { opciones, ...props }));
const activos = (html) => [...html.matchAll(/aria-pressed="(true|false)"/g)].map((m) => m[1] === "true");
const cambiar = (props, valores) => GrupoBotones({ opciones, ...props }).props.onValueChange(valores);

// HTML del control: sin `multiple` no puede cambiar nada más que lo que se cambie a propósito.
test("sin multiple el HTML es el de siempre", () => {
  const dos = opciones.slice(0, 2);
  const grupo = (extra, botones) => `<div data-orientation="horizontal" role="group"${extra} class="inline-flex w-fit items-center gap-1 rounded-lg border border-border/60 bg-secondary/80 h-control p-0.5">${botones}</div>`;
  const boton = (letra, activo, talla = "px-3 text-control", deshabilitado = false) =>
    `<button type="button"${activo ? ' data-pressed=""' : ""}${deshabilitado ? ' data-disabled="" aria-disabled="true" disabled=""' : ' aria-disabled="false"'} tabindex="-1" aria-pressed="${activo}" class="inline-flex items-center gap-1.5 rounded-md font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring hover:text-foreground data-pressed:bg-card data-pressed:text-foreground data-pressed:shadow-xs dark:data-pressed:bg-input disabled:pointer-events-none disabled:opacity-50 h-7 ${talla}">${letra}</button>`;
  assert.equal(pintar({ opciones: dos, valor: "a", etiqueta: "Vista" }), grupo(' aria-label="Vista"', boton("A", true) + boton("B", false)));
  assert.equal(pintar({ opciones: dos, defaultValor: "b", tamano: "sm" }), grupo("", boton("A", false, "px-2 text-etiqueta") + boton("B", true, "px-2 text-etiqueta")));
  assert.equal(pintar({ opciones: [dos[0], { ...dos[1], disabled: true }], valor: "a" }), grupo("", boton("A", true) + boton("B", false, undefined, true)));
});

test("multiple: varias activas, o ninguna", () => {
  assert.deepEqual(activos(pintar({ multiple: true, valor: ["a", "c"] })), [true, false, true]);
  assert.deepEqual(activos(pintar({ multiple: true, defaultValor: ["b", "c"] })), [false, true, true]);
  assert.deepEqual(activos(pintar({ multiple: true, valor: [] })), [false, false, false]);
  assert.deepEqual(activos(pintar({ multiple: true })), [false, false, false]);
});

test("multiple llega a base-ui, sin repetidos; sin valor queda sin controlar", () => {
  const { props } = GrupoBotones({ opciones, multiple: true, valor: ["c", "c", "a"] });
  assert.equal(props.multiple, true);
  assert.deepEqual(props.value, ["c", "a"]);
  assert.equal(props.defaultValue, undefined);
  assert.equal(GrupoBotones({ opciones, multiple: true }).props.value, undefined);
  assert.ok(!GrupoBotones({ opciones, valor: "a" }).props.multiple);
});

test("multiple: onCambio entrega la lista en el orden de las opciones, también vacía", () => {
  const vistos = [];
  const props = { multiple: true, onCambio: (v) => vistos.push(v) };
  cambiar(props, ["c", "a"]);
  cambiar(props, ["x", "b"]);
  cambiar(props, []);
  assert.deepEqual(vistos, [["a", "c"], ["b"], []]);
});

test("sin multiple: onCambio entrega un valor y la opción activa no se apaga", () => {
  const vistos = [];
  const props = { valor: "a", onCambio: (v) => vistos.push(v) };
  cambiar(props, ["b"]);
  cambiar(props, []);
  assert.deepEqual(vistos, ["b"]);
});

test("valoresSegunOpciones: orden de las opciones, sin repetidos ni ajenos", () => {
  assert.deepEqual(valoresSegunOpciones(opciones, ["c", "a"]), ["a", "c"]);
  assert.deepEqual(valoresSegunOpciones(opciones, ["c", "a", "a"]), ["a", "c"]);
  assert.deepEqual(valoresSegunOpciones(opciones, ["x", "b"]), ["b"]);
  assert.deepEqual(valoresSegunOpciones(opciones, []), []);
  assert.deepEqual(valoresSegunOpciones([...opciones, opciones[0]], ["a"]), ["a"]);
});

test("en oscuro el activo usa `input`, más claro que el fondo del grupo; en claro sigue en `card`", () => {
  for (const props of [{ valor: "a" }, { multiple: true, valor: ["a"] }]) {
    const clases = pintar(props).match(/<button[^>]*? class="([^"]*)"/)[1].split(" ");
    assert.ok(clases.includes("dark:data-pressed:bg-input"));
    assert.ok(clases.includes("data-pressed:bg-card"));
  }
});
