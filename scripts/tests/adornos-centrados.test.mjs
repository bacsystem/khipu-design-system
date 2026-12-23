import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #156: en una celda de rejilla más alta que el control, la caja que posiciona el adorno (✕, caret, icono) no se estira;
// si lo hace, `top-1/2` se mide contra la celda y el adorno queda descentrado. La geometría se comprueba en el navegador;
// aquí se fija la clase de la caja que lo impide.
const { Autocomplete } = await cargarTsx("components/formularios/autocomplete");
const { Buscador } = await cargarTsx("components/formularios/buscador");
const { Combobox } = await cargarTsx("components/formularios/combobox");
const { Contrasena } = await cargarTsx("components/formularios/contrasena");
const { EntradaDecimal } = await cargarTsx("components/formularios/entrada-decimal");
const { EntradaFecha } = await cargarTsx("components/formularios/entrada-fecha");
const { EntradaFechaHora } = await cargarTsx("components/formularios/entrada-fecha-hora");
const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");

const clases = (el) => renderToStaticMarkup(el).match(/^<div[^>]*? class="([^"]*)"/)[1].split(" ");
const nada = () => {};

// La caja es la raíz del control: con `h-fit` la rejilla no la estira (y, en una fila flex, no cambia su alineación).
for (const [nombre, el] of Object.entries({
  EntradaFecha: h(EntradaFecha, { id: "x", valor: "2026-09-15", limpiable: true }),
  Combobox: h(Combobox, { id: "x", items: [] }),
  Autocomplete: h(Autocomplete, { id: "x", items: [] }),
  Buscador: h(Buscador, { id: "x", valor: "a", onCambio: nada }),
})) {
  test(`${nombre}: la caja del adorno mide lo que el control`, () => {
    const c = clases(el);
    assert.ok(c.includes("relative"), "la raíz es la caja que posiciona el adorno");
    assert.ok(c.includes("h-fit"), c.join(" "));
  });
}

// La caja va dentro de una raíz en rejilla (la del aviso o el medidor): la raíz no reparte la altura sobrante entre sus filas.
for (const [nombre, el] of Object.entries({
  Contrasena: h(Contrasena, { id: "x", valor: "", onCambio: nada }),
  EntradaFechaHora: h(EntradaFechaHora, { id: "x", valor: "2026-09-15T14:30", onCambio: nada }),
  EntradaDecimal: h(EntradaDecimal, { id: "x", valor: 1, onCambio: nada, sufijo: "%" }),
  EntradaMonto: h(EntradaMonto, { id: "x", valor: 1, moneda: "PEN", onCambio: nada }),
})) {
  test(`${nombre}: la raíz no estira la fila del control`, () => {
    const c = clases(el);
    assert.ok(c.includes("grid") && c.includes("content-start"), c.join(" "));
  });
}
