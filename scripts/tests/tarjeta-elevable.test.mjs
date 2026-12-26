// #319: `TARJETA_ELEVABLE` sube 2 px al pasar el mouse. Si la zona sensible se mueve con la tarjeta, un cursor en el borde inferior
// queda fuera al subir, la tarjeta baja, vuelve a entrar y sube otra vez: vibra. Mientras está elevada, un `::before` cubre la huella en reposo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { TARJETA_ELEVABLE } = await cargarTsx("lib/estilos");
const { Metrica } = await cargarTsx("components/patrones/metricas");
const { TarjetaEnlace } = await cargarTsx("components/patrones/tarjeta-enlace");

const receta = TARJETA_ELEVABLE.split(" ");
const clasesDe = (marcado, patron) => (marcado.match(patron)?.[1] ?? "").replaceAll("&amp;", "&").replaceAll("&#x27;", "'").split(" ");

/** Desplazamiento (px) que la tarjeta deja libre abajo: el borde de 1 px de `TARJETA` más los 2 px que sube. */
const BANDA = ["absolute", "-inset-x-px", "-top-px", "-bottom-[3px]", "-z-1", "content-['']"].map((c) => `motion-safe:hover:before:${c}`);

test("mientras la tarjeta sube, el `::before` cubre su huella en reposo, con el borde incluido", () => {
  assert.ok(receta.includes("motion-safe:hover:-translate-y-0.5"), "la elevación de 2 px se mantiene");
  for (const clase of BANDA) assert.ok(receta.includes(clase), clase);
});

test("la banda existe solo cuando hay elevación: con «reducir movimiento» no hay traslado ni pseudo-elemento", () => {
  // Sin `translate`, la tarjeta no es bloque contenedor y un `absolute` se iría al ancestro posicionado más cercano.
  const pseudo = receta.filter((c) => c.includes("before:"));
  assert.ok(pseudo.length > 0);
  for (const clase of pseudo) assert.ok(clase.startsWith("motion-safe:hover:before:"), clase);
  assert.ok(receta.includes("hover:shadow-elevada"), "la sombra sigue cambiando siempre");
});

test("la banda queda detrás del contenido y del enlace estirado", () => {
  assert.ok(receta.includes("motion-safe:hover:before:-z-1"));
  assert.ok(!receta.some((c) => /before:z-\d/.test(c)), "un z positivo taparía los controles y el enlace de `TarjetaEnlace`");
});

test("`Metrica` y `TarjetaEnlace` llevan la banda sin que el componente la repita", () => {
  const metrica = clasesDe(renderToStaticMarkup(h(Metrica, { etiqueta: "Ventas", valor: "S/ 1 200" })), /^<div class="([^"]*)"/);
  const enlace = clasesDe(renderToStaticMarkup(h(TarjetaEnlace, { titulo: "Facturación", href: "/f" })), /^<div data-slot="tarjeta-enlace" class="([^"]*)"/);
  for (const clases of [metrica, enlace]) for (const clase of BANDA) assert.ok(clases.includes(clase), clase);
});
