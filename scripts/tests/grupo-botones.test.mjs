import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { GrupoBotones } = await cargarTsx("components/ui/grupo-botones");

const opciones = [
  { valor: "a", etiqueta: "Uno" },
  { valor: "b", etiqueta: "Dos" },
];

/** La clase (`class="…"`) del botón de la opción `valor`. */
const claseDe = (salida, valor) => {
  const boton = salida.match(new RegExp(`<button[^>]*value="${valor}"[^>]*>`))?.[0] ?? "";
  return boton.match(/class="([^"]*)"/)?.[1] ?? "";
};

test("en oscuro el boton activo usa input y no card", () => {
  const salida = renderToStaticMarkup(h(GrupoBotones, { opciones, defaultValor: "a" }));
  const clase = claseDe(salida, "a");
  assert.ok(clase.split(" ").includes("dark:data-pressed:bg-input"), "el activo lleva dark:data-pressed:bg-input");
  assert.ok(clase.split(" ").includes("data-pressed:bg-card"), "en claro sigue igual: data-pressed:bg-card");
  assert.ok(!clase.split(" ").includes("dark:data-pressed:bg-card"), "no pinta card en oscuro");
});
