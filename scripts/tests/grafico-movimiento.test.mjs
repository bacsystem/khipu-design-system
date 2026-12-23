// El servidor no conoce «reducir movimiento»: el primer render del cliente tiene que dar el mismo HTML con o sin la preferencia (#161).
import assert from "node:assert/strict";
import { test } from "node:test";
import { hasReducedMotionListener, prefersReducedMotion } from "motion-dom";
import { useReducedMotion } from "motion/react";
import React, { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { GraficoAnillos, GraficoBarras, GraficoDona, GraficoLineas } = await cargarTsx("components/datos/grafico");
const { Sparkline } = await cargarTsx("components/datos/kpi");
const { TrazoAnimado } = await cargarTsx("components/datos/trazo-animado");

/** `null` es lo que ve el servidor; `true`, un cliente con «reducir movimiento». */
function conPreferencia(reducir, hacer) {
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = reducir;
  // `motion-dom` llega con `motion`: si fuera otra copia que la de `motion/react`, simularla no tendría efecto y las pruebas pasarían en vacío.
  let visto;
  renderToStaticMarkup(h(() => ((visto = useReducedMotion()), null)));
  assert.equal(visto, reducir, "la preferencia simulada no llega a motion/react");
  return hacer();
}

const series = [{ nombre: "S", valores: [1, 2] }];
const partes = [{ nombre: "A", valor: 1 }, { nombre: "B", valor: 2 }];
// Dos anillos con el mismo valor: el estado final de ambos es el mismo.
const anillos = [{ nombre: "A", valor: 60 }, { nombre: "B", valor: 60 }];
const CASOS = {
  Sparkline: [h(Sparkline, { datos: [1, 3, 2] }), 'stroke-dasharray="0 1"'],
  "GraficoLineas con área": [h(GraficoLineas, { categorias: ["a", "b"], series, area: true }), "opacity:0"],
  GraficoBarras: [h(GraficoBarras, { categorias: ["a", "b"], series }), "scaleY(0)"],
  GraficoDona: [h(GraficoDona, { partes }), "opacity:0"],
  GraficoAnillos: [h(GraficoAnillos, { series: anillos }), 'stroke-dasharray="0 1"'],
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

/**
 * El árbol de un montaje en el cliente (no una hidratación): sin DOM no hay renderer de cliente, así que se llama al componente con los
 * hooks resueltos como React lo hace al montar; en particular `useSyncExternalStore` lee el snapshot del cliente y no el del servidor.
 */
function montadoEnCliente(Componente, props, reducir) {
  const internos = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  return conPreferencia(reducir, () => {
    const anterior = internos.H;
    internos.H = {
      useState: (v) => [typeof v === "function" ? v() : v, () => {}],
      useSyncExternalStore: (_, enCliente) => enCliente(),
      useId: () => "id",
      useRef: (v) => ({ current: v }),
      useEffect: () => {},
    };
    try {
      return Componente(props);
    } finally {
      internos.H = anterior;
    }
  });
}

/** Las props de cada elemento animado (trazo, área, sectores de la dona y anillos) según cómo se monte. */
function animados(montar, reducir) {
  const [area] = buscar(montar(GraficoLineas, { categorias: ["a", "b"], series, area: true }, reducir), (n) => n.type?.name === "AreaAnimada");
  return {
    trazo: buscar(montar(TrazoAnimado, { d: "M0,0", stroke: "red", retraso: 0.5 }, reducir), (n) => n.props.d).map((n) => n.props),
    area: [montar(area.type, { ...area.props, retraso: 0.5 }, reducir).props],
    dona: buscar(montar(GraficoDona, { partes }, reducir), (n) => n.props["data-parte"]).map((n) => n.props),
    anillo: buscar(montar(GraficoAnillos, { series: anillos }, reducir), (n) => n.props.animate).map((n) => n.props),
  };
}

const FINAL = { trazo: { pathLength: 1 }, area: { opacity: 0.14 }, dona: { opacity: 1 }, anillo: { pathLength: 0.6 } };
const INICIAL = { trazo: { pathLength: 0 }, area: { opacity: 0 }, dona: { opacity: 0 }, anillo: { pathLength: 0 } };

test("al hidratar con «reducir movimiento»: mismo `initial` que el servidor y sin animar ni esperar hasta el estado final", () => {
  for (const [nombre, elementos] of Object.entries(animados(arbol, true))) {
    assert.ok(elementos.length > 0, nombre);
    for (const p of elementos) {
      assert.deepEqual(p.initial, INICIAL[nombre], nombre);
      assert.deepEqual(p.animate, FINAL[nombre], nombre);
      assert.deepEqual(p.transition, { duration: 0 }, nombre);
    }
  }
});

test("un montaje de cliente con «reducir movimiento» nace en el estado final: ningún fotograma vacío", () => {
  for (const [nombre, elementos] of Object.entries(animados(montadoEnCliente, true))) {
    assert.ok(elementos.length > 0, nombre);
    for (const p of elementos) {
      assert.equal(p.initial, false, nombre);
      assert.deepEqual(p.animate, FINAL[nombre], nombre);
      assert.deepEqual(p.transition, { duration: 0 }, nombre);
    }
  }
});

test("sin la preferencia se anima desde el estado inicial, se monte como se monte", () => {
  for (const montar of [arbol, montadoEnCliente]) {
    for (const [nombre, elementos] of Object.entries(animados(montar, false))) {
      assert.ok(elementos.length > 0, nombre);
      for (const p of elementos) {
        assert.deepEqual(p.initial, INICIAL[nombre], nombre);
        assert.deepEqual(p.animate, FINAL[nombre], nombre);
        // Un resorte no declara `duration`: anima igual.
        assert.ok(p.transition.type === "spring" || p.transition.duration > 0, nombre);
      }
    }
  }
});
