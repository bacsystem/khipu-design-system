import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #270: los botones sueltos de `formularios/` llevan el foco del kit, no el del navegador ni una sombra.
const { FOCO } = await cargarTsx("lib/estilos");
const { Calendario } = await cargarTsx("components/formularios/calendario");
const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
const { Contrasena } = await cargarTsx("components/formularios/contrasena");
const { Buscador } = await cargarTsx("components/formularios/buscador");
const { EntradaFecha } = await cargarTsx("components/formularios/entrada-fecha");
const { ZonaArchivos } = await cargarTsx("components/formularios/zona-archivos");

const conFoco = (html, patron, cuantos) => {
  const botones = [...html.matchAll(patron)].map((m) => m[0].match(/ class="([^"]*)"/)[1].split(" "));
  assert.ok(botones.length >= cuantos, `${botones.length} < ${cuantos}`);
  for (const clases of botones) for (const c of FOCO.split(" ")) assert.ok(clases.includes(c), `${c}: ${clases.join(" ")}`);
};

test("Calendario: cada día marca el foco con el contorno de FOCO, no con una sombra", () => {
  const html = renderToStaticMarkup(h(Calendario, { valor: "2026-10-05", onCambio() {} }));
  const rejilla = html.slice(html.indexOf("<table"), html.indexOf("</table>"));
  conFoco(rejilla, /<button[^>]*>/g, 28);
  assert.doesNotMatch(rejilla, /focus-visible:ring/);
});

test("presets del rango, ojo de la contraseña y limpiar del buscador llevan FOCO", () => {
  const rango = renderToStaticMarkup(h(EntradaRangoFechas, { id: "r", valor: { desde: "", hasta: "" }, onCambio() {} }));
  conFoco(rango, /<button[^>]*class="[^"]*bg-secondary\/80[^"]*"[^>]*>/g, 4);
  conFoco(renderToStaticMarkup(h(Contrasena, { id: "c", valor: "", onCambio() {} })), /<button[^>]*>/g, 1);
  conFoco(renderToStaticMarkup(h(Buscador, { valor: "a" })), /<button[^>]*aria-label="Limpiar[^>]*>/g, 1);
});

test("ZonaArchivos: el botón de quitar el archivo lleva FOCO", () => {
  const html = renderToStaticMarkup(h(ZonaArchivos, { id: "z", archivo: new File(["x"], "a.pdf"), onCambio() {} }));
  conFoco(html, /<button[^>]*>/g, 1);
});

test("EntradaFecha: la ✕ que quita la fecha lleva FOCO", () => {
  const html = renderToStaticMarkup(h(EntradaFecha, { id: "f", valor: "2026-10-05", limpiable: true, onCambio() {} }));
  conFoco(html, /<button[^>]*title="[^"]*"[^>]*>/g, 1);
});
