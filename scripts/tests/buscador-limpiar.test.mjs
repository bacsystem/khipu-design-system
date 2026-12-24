import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #211: al limpiar, el botón desaparece y el foco caía en <body>; deshabilitado, limpiar seguía activo.
const { Buscador } = await cargarTsx("components/formularios/buscador");

/** Elementos del árbol que devuelve el componente, también los que viajan en props (`accionFin`), sin pintar los hijos. */
const elementos = (n) =>
  Array.isArray(n) ? n.flatMap(elementos) : isValidElement(n) ? [n, ...Object.values(n.props).flatMap(elementos)] : [];

function arbol(props) {
  let salida;
  renderToStaticMarkup(
    h(function Sonda() {
      salida = Buscador(props);
      return salida;
    }),
  );
  return elementos(salida);
}

for (const variante of ["filtro", "campo"]) {
  test(`Buscador ${variante}: limpiar vacía el valor y devuelve el foco al input`, () => {
    const pasos = [];
    const todos = arbol({ variante, valor: "ACME", onCambio: (v) => pasos.push(v) });
    const input = todos.find((e) => e.props.type === "search");
    input.props.ref.current = { focus: () => pasos.push("foco") };
    todos.find((e) => e.props["aria-label"] === "Limpiar búsqueda").props.onClick();
    assert.deepEqual(pasos, ["", "foco"]);
  });

  for (const [estado, atributo] of [["disabled", "disabled"], ["readOnly", "readOnly"]]) {
    test(`Buscador ${variante}: con ${estado} no hay nada que pulsar para limpiar`, () => {
      const html = renderToStaticMarkup(h(Buscador, { variante, valor: "ACME", [estado]: true, onCambio() {} }));
      assert.doesNotMatch(html, /<button/);
      assert.match(html, new RegExp(`<input[^>]* ${atributo}=""`, "i"));
      assert.match(renderToStaticMarkup(h(Buscador, { variante, valor: "ACME", onCambio() {} })), /<button/);
    });
  }
}
