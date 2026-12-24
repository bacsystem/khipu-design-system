import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Deslizador } = await cargarTsx("components/formularios/deslizador");
const { Campo } = await cargarTsx("components/formularios/campo");

test("Deslizador sin nombre posible: avisa una sola vez en desarrollo", (t) => {
  const aviso = t.mock.method(console, "warn", () => {});
  const pintar = (p, campo) => {
    const d = h(Deslizador, { valor: 1, onCambio() {}, ...p });
    renderToStaticMarkup(campo ? h(Campo, { id: "x", etiqueta: "E" }, d) : d);
  };
  pintar({ etiqueta: "Monto" });
  pintar({ id: "x" }, true);
  assert.equal(aviso.mock.callCount(), 0, "con etiqueta o con su Campo no hay nada que avisar");
  pintar({ id: "otro" }, true);
  pintar({ id: "x" });
  assert.equal(aviso.mock.callCount(), 1);
  assert.match(aviso.mock.calls[0].arguments[0], /nombre accesible/);
});
