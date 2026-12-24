import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #195: con `inline-flex` la raíz medía lo que su texto y se salía de una celda estrecha (166 px en una de 160).
// La geometría se comprueba en el navegador; aquí se fijan las clases de la raíz.
const { EntradaFecha } = await cargarTsx("components/formularios/entrada-fecha");

const raiz = (props) => renderToStaticMarkup(h(EntradaFecha, { id: "x", valor: "2026-09-15", ...props })).match(/^<div class="([^"]*)"/)[1].split(" ");

test("EntradaFecha: en un formulario la raíz es un bloque flex que ocupa su contenedor", () => {
  const c = raiz();
  assert.ok(c.includes("flex") && c.includes("min-w-0"), c.join(" "));
  // `w-full` empujaría a sus vecinos en una fila (p. ej. la hora de EntradaFechaHora).
  assert.ok(!c.includes("inline-flex") && !c.includes("w-full"), c.join(" "));
});

test("EntradaFecha enBarra: la píldora mide su texto, sin pasar del contenedor", () => {
  const c = raiz({ enBarra: true });
  assert.ok(c.includes("inline-flex") && c.includes("max-w-full") && c.includes("min-w-0"), c.join(" "));
  assert.ok(!c.includes("flex"), c.join(" "));
});

test("EntradaFecha: el ancho de `className` manda (rango de fechas)", () => {
  assert.ok(raiz({ className: "w-40" }).includes("w-40"));
});
