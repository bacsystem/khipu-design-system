import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #195: con `inline-flex` la raíz medía lo que su texto y se salía de una celda estrecha (166 px en una de 160).
// La geometría se comprueba en el navegador; aquí se fijan las clases de la raíz.
const { EntradaFecha } = await cargarTsx("components/formularios/entrada-fecha");
const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
const { EntradaFechaHora } = await cargarTsx("components/formularios/entrada-fecha-hora");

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

// #281: el disparador gasta 72 px en relleno, iconos y borde, y la fecha más larga mide 107 px a 16 px («May 28, 2026» en Inter):
// menos de 180 px la recorta en móvil. Las raíces de las fechas son los `<div>` con `relative h-fit`.
const raices = (nodo) => [...renderToStaticMarkup(nodo).matchAll(/<div class="(relative h-fit [^"]*)"/g)].map((m) => m[1].split(" "));
const anchos = (clases) => clases.filter((c) => /^(md:)?(w|min-w|basis)-(?!0$)/.test(c)).sort();

test("EntradaRangoFechas: las dos fechas miden lo bastante para no recortarse", () => {
  const fechas = raices(h(EntradaRangoFechas, { id: "r", valor: { desde: "2026-05-28", hasta: "2026-09-28" }, onCambio() {} }));
  assert.deepEqual(fechas.map(anchos), [["md:w-44", "w-48"], ["md:w-44", "w-48"]]);
});

test("EntradaFechaHora: la hora baja de línea antes de que la fecha se recorte, sin fijarle un mínimo", () => {
  const [fecha] = raices(h(EntradaFechaHora, { id: "c", valor: "2026-05-28T10:00", onCambio() {} }));
  assert.deepEqual(anchos(fecha), ["basis-48", "md:basis-44"]);
  assert.ok(fecha.includes("grow"), fecha.join(" "));
});

// En un hueco más estrecho que la fecha, la fila (dentro de un `grid`) tiene que poder encoger, y la fecha no pasar de ella.
const filas = (nodo) => [...renderToStaticMarkup(nodo).matchAll(/<div class="([^"]*\bflex-wrap items-[^"]*)"/g)].map((m) => m[1].split(" "));

test("EntradaRangoFechas y EntradaFechaHora: en un hueco estrecho no desbordan", () => {
  const rango = h(EntradaRangoFechas, { id: "r", valor: {}, onCambio() {} });
  for (const nodo of [rango, h(EntradaFechaHora, { id: "c", onCambio() {} })]) {
    const [fila, ...otras] = filas(nodo);
    assert.equal(otras.length, 0);
    assert.ok(fila.includes("min-w-0"), fila.join(" "));
  }
  for (const fecha of raices(rango)) assert.ok(fecha.includes("max-w-full"), fecha.join(" "));
});
