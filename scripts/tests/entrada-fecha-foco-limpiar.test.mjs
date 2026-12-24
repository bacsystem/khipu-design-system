import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #297: la ✕ desaparece al vaciar; el foco tiene que pasar antes al disparador. `EntradaFechaHora` y `EntradaMes` usan esta base.
const { EntradaFechaBase } = await cargarTsx("components/formularios/entrada-fecha");
const { Campo } = await cargarTsx("components/formularios/campo");

const nodos = (n) => (Array.isArray(n) ? n.flatMap(nodos) : n && typeof n === "object" ? [n, ...nodos(n.props?.children)] : []);

test("EntradaFecha: la ✕ lleva el foco al disparador y vacía el valor", () => {
  const pasos = [];
  renderToStaticMarkup(
    h(() => {
      const pulsado = useRef(false);
      const arbol = nodos(EntradaFechaBase({ id: "f", valor: "2026-09-15", limpiable: true, onCambio: (v) => pasos.push(["cambio", v]) }));
      const disparador = arbol.find((n) => n.props?.id === "f");
      const equis = arbol.find((n) => n.type === "button" && n.props["aria-label"] === "Quitar la fecha");
      disparador.props.ref.current = { focus: () => pasos.push(["foco"]) };
      // Vaciar cambia estado y el componente se vuelve a pintar: se pulsa una sola vez.
      if (!pulsado.current) {
        pulsado.current = true;
        equis.props.onClick();
      }
      return null;
    }),
  );
  assert.deepEqual(pasos, [["foco"], ["cambio", ""]]);
});

// La etiqueta del `Campo` es todo el nombre del disparador: tras vaciar, el `placeholder` lo describe.
const trasLimpiar = ({ conserva = false, campo = "f", ...props } = {}) => {
  let disparador, html;
  const Sonda = () => {
      const [valor, setValor] = useState("2026-09-15");
      const pulsado = useRef(false);
      const arbol = EntradaFechaBase({ id: "f", valor, limpiable: true, describidoPor: "f-ayuda", onCambio: (v) => { if (!conserva) setValor(v); }, ...props });
      disparador = nodos(arbol).find((n) => n.props?.id === "f");
      const equis = nodos(arbol).find((n) => n.type === "button" && n.props["aria-label"] === "Quitar la fecha");
      if (!pulsado.current) {
        pulsado.current = true;
        equis.props.onClick();
      }
      html = arbol;
      return null;
  };
  renderToStaticMarkup(campo ? h(Campo, { id: campo, etiqueta: "Fecha" }, h(Sonda)) : h(Sonda));
  return { ids: disparador.props["aria-describedby"].split(" "), vacio: nodos(html).find((n) => n.type === "span" && n.props.id) };
};

test("EntradaFecha: tras la ✕, el `placeholder` describe el disparador, antes de lo que ya tenía", () => {
  const { ids, vacio } = trasLimpiar();
  assert.deepEqual(ids, [vacio.props.id, "f-ayuda"]);
  assert.equal(vacio.props.children, "Elegir fecha");
});

test("EntradaFecha: si la app conserva el valor, la descripción no cambia", () => {
  assert.deepEqual(trasLimpiar({ conserva: true }).ids, ["f-ayuda"]);
});

// Sin una etiqueta de fuera, el nombre del disparador sale de su contenido y ya dice el `placeholder`.
test("EntradaFecha sin `Campo`, o con un `Campo` de otro control: tras la ✕ el `placeholder` no se repite en la descripción", () => {
  assert.deepEqual(trasLimpiar({ campo: null }).ids, ["f-ayuda"]);
  assert.deepEqual(trasLimpiar({ campo: null, etiqueta: "Fecha de inicio" }).ids, ["f-ayuda"]);
  assert.deepEqual(trasLimpiar({ campo: "otro" }).ids, ["f-ayuda"]);
});
