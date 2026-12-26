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

/** Clases fijas de la banda; el borde inferior se comprueba aparte, por su relación con la elevación. */
const BANDA = ["absolute", "-inset-x-px", "-top-px", "-z-1", "content-['']"].map((c) => `motion-safe:hover:before:${c}`);
const BORDE_PX = 1; // `border` de `TARJETA`

/** Evalúa en px un valor de Tailwind (`[calc(1px+var(--spacing)*0.5)]`, `0.5`, `[3px]`) para un `--spacing` dado. */
function enPx(valor, spacing) {
  const crudo = valor.startsWith("[") ? valor.slice(1, -1) : `calc(var(--spacing)*${valor})`;
  const expr = crudo.replace(/^calc\((.*)\)$/, "$1").replaceAll("var(--spacing)", String(spacing)).replace(/(\d+(?:\.\d+)?)px/g, "$1");
  assert.match(expr, /^[\d.+\-*/() ]+$/, `valor no evaluable: ${valor}`);
  return Function(`return (${expr})`)();
}
const valorDe = (prefijo) => {
  const clase = receta.find((c) => c.startsWith(prefijo));
  assert.ok(clase, prefijo);
  return clase.slice(prefijo.length);
};

test("mientras la tarjeta sube, el `::before` cubre su huella en reposo con cualquier tamaño de letra del navegador", () => {
  for (const clase of BANDA) assert.ok(receta.includes(clase), clase);
  const elevacion = valorDe("motion-safe:hover:-translate-y-");
  const banda = valorDe("motion-safe:hover:before:-bottom-");
  // `--spacing` es 0.25rem: 4 px con la letra por defecto, 5 y 6 px con la del navegador a 20 y 24 px.
  for (const spacing of [4, 5, 6]) {
    const sube = enPx(elevacion, spacing);
    assert.ok(sube > 0, "la tarjeta sigue elevándose");
    assert.ok(Math.abs(enPx(banda, spacing) - (BORDE_PX + sube)) < 1e-9, `con --spacing ${spacing}px la banda mide ${enPx(banda, spacing)} y debe medir ${BORDE_PX + sube}`);
  }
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
  for (const clases of [metrica, enlace]) {
    for (const clase of BANDA) assert.ok(clases.includes(clase), clase);
    assert.ok(clases.some((c) => c.startsWith("motion-safe:hover:before:-bottom-")));
    // `overflow-hidden` en la tarjeta recortaría la banda y la vibración volvería (design-system.md, «Tarjeta»).
    assert.ok(!clases.some((c) => /(^|:)overflow-(hidden|clip)$/.test(c)), "una tarjeta elevable no recorta su desborde");
  }
});
