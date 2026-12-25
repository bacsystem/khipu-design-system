import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #298: en colores forzados el fondo y el color del texto se anulan; el elegido, el actual y el tramo se marcan con borde o subrayado.
const { Calendario } = await cargarTsx("components/formularios/calendario");
const { CalendarioMes } = await cargarTsx("components/formularios/entrada-mes");
const { hoyIso, sumarDias } = await cargarTsx("lib/calendario");
const estilos = await cargarTsx("lib/estilos");

/** Las clases `forced-colors:` de cada botón con fecha, sin el prefijo. */
const marcas = (nodo) =>
  Object.fromEntries(
    [...renderToStaticMarkup(nodo).matchAll(/<button[^>]*data-iso="([^"]*)"[^>]*class="([^"]*)"/g)].map(([, iso, clases]) => [
      iso,
      clases.split(" ").filter((c) => c.startsWith("forced-colors:") && !c.includes("focus")).map((c) => c.slice(14)).sort().join(" "),
    ]),
  );

const ELEGIDO = "border-2 border-solid";
const ACTUAL = "underline underline-offset-4";
const hoy = hoyIso();
// Un día del mes de hoy que no es hoy.
const otro = `${hoy.slice(0, 8)}${hoy.endsWith("-10") ? "11" : "10"}`;

test("Calendario: el elegido lleva borde, hoy subrayado y, si es las dos cosas, las dos marcas", () => {
  const dias = marcas(h(Calendario, { valor: otro, onElegir() {} }));
  assert.equal(dias[otro], ELEGIDO);
  assert.equal(dias[hoy], ACTUAL);
  assert.equal(marcas(h(Calendario, { valor: hoy, onElegir() {} }))[hoy], `${ELEGIDO} ${ACTUAL}`);
});

test("Calendario en rango: extremos con borde, intermedios con borde punteado y los de fuera sin marca", () => {
  const desde = "2026-05-11";
  const dias = marcas(h(Calendario, { modo: "rango", valor: { desde, hasta: sumarDias(desde, 3) }, onElegir() {} }));
  assert.equal(dias["2026-05-11"], ELEGIDO);
  assert.equal(dias["2026-05-14"], ELEGIDO);
  assert.equal(dias["2026-05-12"], "border border-dashed");
  assert.equal(dias["2026-05-13"], "border border-dashed");
  assert.equal(dias["2026-05-10"], "");
  assert.equal(dias["2026-05-15"], "");
});

test("EntradaMes: el mes elegido lleva borde y el actual subrayado", () => {
  const actual = hoy.slice(0, 7);
  const elegido = `${actual.slice(0, 5)}${actual.endsWith("-03") ? "04" : "03"}`;
  const pintar = (valor) => marcas(h(CalendarioMes, { valor, locale: "es", onElegir() {} }));
  assert.equal(pintar(elegido)[elegido], ELEGIDO);
  assert.equal(pintar(elegido)[actual], ACTUAL);
  assert.equal(pintar(actual)[actual], `${ELEGIDO} ${ACTUAL}`);
});

test("lib/estilos: las tres recetas de estado en colores forzados", () => {
  assert.equal(estilos.SELECCION_FORZADA, "forced-colors:border-2 forced-colors:border-solid");
  assert.equal(estilos.TRAMO_FORZADO, "forced-colors:border forced-colors:border-dashed");
  assert.equal(estilos.ACTUAL_FORZADO, "forced-colors:underline forced-colors:underline-offset-4");
});

test("Calendario y EntradaMes usan las recetas, no sus literales", () => {
  for (const nombre of ["calendario", "entrada-mes"]) {
    const fuente = readFileSync(new URL(`../../src/components/formularios/${nombre}.tsx`, import.meta.url), "utf8");
    assert.doesNotMatch(fuente, /forced-colors:(border|underline)/, nombre);
  }
});
