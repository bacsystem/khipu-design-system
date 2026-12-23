// El servidor no conoce «reducir movimiento»: el primer render del cliente tiene que dar el mismo HTML con o sin la preferencia (#183).
import assert from "node:assert/strict";
import { test } from "node:test";
import { hasReducedMotionListener, prefersReducedMotion } from "motion-dom";
import React, { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { ChipFlotante } = await cargarTsx("components/patrones/chip-flotante");

/** `null` es lo que ve el servidor; `true`, un cliente con «reducir movimiento»; `false`, uno sin ella. */
function conPreferencia(reducir, hacer) {
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = reducir;
  return hacer();
}

/** El `<m.span>` del latido: el que lleva `initial` (se llama al componente dentro de un render, porque usa hooks). */
function latido(props, reducir) {
  let salida;
  const Espia = () => {
    salida = ChipFlotante(props);
    return null;
  };
  conPreferencia(reducir, () => renderToStaticMarkup(h(Espia)));
  return salida.props.children.props.children.props;
}

const PROPS = { pulso: 1, children: "Correcto" };

test("con `pulso`, el HTML del servidor y el del cliente con «reducir movimiento» coinciden", () => {
  const servidor = conPreferencia(null, () => renderToStaticMarkup(h(ChipFlotante, PROPS)));
  const cliente = conPreferencia(true, () => renderToStaticMarkup(h(ChipFlotante, PROPS)));
  assert.match(servidor, /transform:scale\(0\.7\)/);
  assert.equal(cliente, servidor);
});

test("con «reducir movimiento» el chip llega a su tamaño final sin animar", () => {
  const quieto = latido(PROPS, true);
  assert.deepEqual(quieto.animate, { scale: [1.12, 1] });
  assert.deepEqual(quieto.transition, { duration: 0 });
});

test("sin la preferencia, el latido dura", () => {
  const normal = latido(PROPS, false);
  assert.deepEqual(normal.animate, { scale: [1.12, 1] });
  assert.ok(normal.transition.duration > 0);
});

test("sin `pulso` no late", () => {
  for (const pulso of [undefined, 0]) {
    const quieto = latido({ ...PROPS, pulso }, false);
    assert.equal(quieto.initial, false);
    assert.equal(quieto.animate, undefined);
  }
});

/**
 * Las props del latido en un montaje de cliente (no una hidratación): sin DOM no hay renderer de cliente, así que se llama al componente
 * con los hooks resueltos como React lo hace al montar; en particular `useSyncExternalStore` lee el snapshot del cliente.
 */
function latidoMontadoEnCliente(props, reducir) {
  const internos = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  return conPreferencia(reducir, () => {
    const anterior = internos.H;
    internos.H = { useState: (v) => [typeof v === "function" ? v() : v, () => {}], useSyncExternalStore: (_, enCliente) => enCliente(), useEffect: () => {} };
    try {
      return ChipFlotante(props).props.children.props.children.props;
    } finally {
      internos.H = anterior;
    }
  });
}

test("un montaje de cliente con «reducir movimiento» nace en su tamaño final: ningún fotograma a 0,7", () => {
  const quieto = latidoMontadoEnCliente(PROPS, true);
  assert.equal(quieto.initial, false);
  assert.deepEqual(quieto.animate, { scale: [1.12, 1] });
  assert.deepEqual(quieto.transition, { duration: 0 });
});

test("un montaje de cliente sin la preferencia late desde 0,7", () => {
  assert.deepEqual(latidoMontadoEnCliente(PROPS, false).initial, { scale: 0.7 });
});

test("al hidratar con «reducir movimiento», `initial` es el mismo del servidor", () => {
  assert.deepEqual(latido(PROPS, true).initial, latido(PROPS, null).initial);
});
