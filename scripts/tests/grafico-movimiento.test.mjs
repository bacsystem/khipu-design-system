// El servidor no conoce «reducir movimiento»: el primer render del cliente tiene que dar el mismo HTML con o sin la preferencia (#161).
import assert from "node:assert/strict";
import { test } from "node:test";
import { hasReducedMotionListener, prefersReducedMotion } from "motion-dom";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { GraficoBarras, GraficoDona, GraficoLineas } = await cargarTsx("components/datos/grafico");
const { Sparkline } = await cargarTsx("components/datos/kpi");
const { TrazoAnimado } = await cargarTsx("components/datos/trazo-animado");

/** `null` es lo que ve el servidor; `true`, un cliente con «reducir movimiento». */
function conPreferencia(reducir, hacer) {
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = reducir;
  return hacer();
}

const series = [{ nombre: "S", valores: [1, 2] }];
const partes = [{ nombre: "A", valor: 1 }, { nombre: "B", valor: 2 }];
const CASOS = {
  Sparkline: [h(Sparkline, { datos: [1, 3, 2] }), 'stroke-dasharray="0 1"'],
  "GraficoLineas con área": [h(GraficoLineas, { categorias: ["a", "b"], series, area: true }), "opacity:0"],
  GraficoBarras: [h(GraficoBarras, { categorias: ["a", "b"], series }), "scaleY(0)"],
  GraficoDona: [h(GraficoDona, { partes }), "opacity:0"],
};

for (const [nombre, [elemento, inicial]] of Object.entries(CASOS)) {
  test(`${nombre}: el HTML del servidor y el del cliente con «reducir movimiento» coinciden`, () => {
    const servidor = conPreferencia(null, () => renderToStaticMarkup(elemento));
    const cliente = conPreferencia(true, () => renderToStaticMarkup(elemento));
    assert.ok(servidor.includes(inicial), `el servidor pinta el estado inicial (${inicial})`);
    assert.equal(cliente, servidor);
  });
}

/** El árbol de elementos que devuelve un componente, llamándolo dentro de un render (usa hooks). */
function arbol(Componente, props, reducir) {
  let salida;
  const Espia = () => {
    salida = Componente(props);
    return null;
  };
  conPreferencia(reducir, () => renderToStaticMarkup(h(Espia)));
  return salida;
}

function buscar(nodo, cumple) {
  if (Array.isArray(nodo)) return nodo.flatMap((n) => buscar(n, cumple));
  if (!nodo?.props) return [];
  return [...(cumple(nodo) ? [nodo] : []), ...buscar(nodo.props.children, cumple)];
}

test("con «reducir movimiento» el trazo, el área y la dona llegan a su estado final sin animar ni esperar", () => {
  const area = (reducir) => {
    const [elemento] = buscar(arbol(GraficoLineas, { categorias: ["a", "b"], series, area: true }, reducir), (n) => n.type?.name === "AreaAnimada");
    return [arbol(elemento.type, { ...elemento.props, retraso: 0.5 }, reducir).props.transition];
  };
  const trazo = (reducir) => buscar(arbol(TrazoAnimado, { d: "M0,0", stroke: "red", retraso: 0.5 }, reducir), (n) => n.props.d).map((n) => n.props.transition);
  const dona = (reducir) => buscar(arbol(GraficoDona, { partes }, reducir), (n) => n.props["data-parte"]).map((n) => n.props.transition);

  for (const [nombre, transiciones] of Object.entries({ area, trazo, dona })) {
    const quietas = transiciones(true);
    assert.ok(quietas.length > 0, nombre);
    for (const t of quietas) assert.deepEqual(t, { duration: 0 }, nombre);
    for (const t of transiciones(false)) assert.ok(t.duration > 0, nombre);
  }
});
