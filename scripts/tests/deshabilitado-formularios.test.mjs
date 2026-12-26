// El atajo de `EntradaRangoFechas` y el número de `StepperNumerico` se atenúan con la receta `DESHABILITADO`, sin copiarla (#347).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { DESHABILITADO } = await cargarTsx("lib/estilos");
const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
const { StepperNumerico } = await cargarTsx("components/formularios/stepper-numerico");

const casos = [
  ["entrada-rango-fechas", h(EntradaRangoFechas, { id: "r", valor: {}, onCambio() {}, disabled: true }), /<button[^>]*>7 días</],
  ["stepper-numerico", h(StepperNumerico, { id: "n", valor: 1, onCambio() {}, disabled: true }), /<input[^>]*role="spinbutton"[^>]*>/],
];

for (const [archivo, nodo, elemento] of casos) {
  test(`${archivo}: lleva cada clase de DESHABILITADO`, () => {
    const clases = renderToStaticMarkup(nodo).match(elemento)[0].match(/ class="([^"]*)"/)[1].split(" ");
    for (const c of DESHABILITADO.split(" ")) assert.ok(clases.includes(c), `falta ${c}`);
  });

  test(`${archivo}: usa la receta y no la copia`, () => {
    const fuente = readFileSync(fileURLToPath(new URL(`../../src/components/formularios/${archivo}.tsx`, import.meta.url)), "utf8");
    assert.match(fuente, /className=\{cn\([^\n]*\bDESHABILITADO\b/);
    assert.doesNotMatch(fuente, /disabled:cursor-not-allowed|disabled:opacity-60/);
  });
}
