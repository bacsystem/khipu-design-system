// Con «reducir movimiento» el HTML del servidor no puede verse vacío (#212): cada elemento animado lleva el CSS que fija su estado final.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { GraficoAnillos, GraficoBarras, GraficoDona, GraficoLineas } = await cargarTsx("components/datos/grafico");
const { Sparkline } = await cargarTsx("components/datos/kpi");

const TRAZO = "motion-reduce:[stroke-dasharray:calc(var(--trazo-final)*1px)_1px]!";
const pintar = (C, props) => renderToStaticMarkup(h(C, props));
/** Las etiquetas del servidor que llevan el estado inicial de Motion. */
const conInicial = (html, inicial) => [...html.matchAll(/<(?:path|g|circle)[^>]*>/g)].map((x) => x[0]).filter((x) => x.includes(inicial));
const tiene = (etiqueta, clase) => etiqueta.match(/ class="([^"]*)"/)?.[1].split(" ").includes(clase);
const series = [{ nombre: "S", valores: [1, 2] }];
const categorias = ["a", "b"];

function todas(html, inicial, clase, cuantas) {
  const etiquetas = conInicial(html, inicial);
  assert.equal(etiquetas.length, cuantas, `elementos con ${inicial}`);
  for (const e of etiquetas) assert.ok(tiene(e, clase), e);
  return etiquetas;
}

test("barras, agrupadas y apiladas: a su altura", () => {
  todas(pintar(GraficoBarras, { categorias, series }), "scaleY(0)", "motion-reduce:transform-none!", 2);
  todas(pintar(GraficoBarras, { categorias, series: [...series, { nombre: "T", valores: [3, 4] }], apiladas: true }), "scaleY(0)", "motion-reduce:transform-none!", 4);
});

test("área: con la opacidad que deja la animación; líneas y sparkline: el trazo completo", () => {
  const html = pintar(GraficoLineas, { categorias, series, area: true });
  todas(html, "opacity:0", "motion-reduce:opacity-[0.14]!", 1);
  for (const etiqueta of [...todas(html, 'stroke-dasharray="0 1"', TRAZO, 1), ...todas(pintar(Sparkline, { datos: [1, 3, 2] }), 'stroke-dasharray="0 1"', TRAZO, 1)]) {
    assert.match(etiqueta, /style="[^"]*--trazo-final:1[;"]/);
  }
});

test("dona: cada sector visible", () => {
  todas(pintar(GraficoDona, { partes: [{ nombre: "A", valor: 1 }, { nombre: "B", valor: 2 }] }), "opacity:0", "motion-reduce:opacity-100!", 2);
});

test("anillos: cada arco con su valor, no lleno", () => {
  const html = pintar(GraficoAnillos, { series: [{ nombre: "A", valor: 40 }, { nombre: "B", valor: 75 }, { nombre: "C", valor: 130 }] });
  const arcos = todas(html, 'stroke-dasharray="0 1"', TRAZO, 3);
  assert.deepEqual(arcos.map((a) => a.match(/--trazo-final:([\d.]+)/)[1]), ["0.4", "0.75", "1"]);
});
