import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Campo, Entrada } = await cargarTsx("components/formularios/campo");

// #190: sin `content-start`, una fila de formulario estirada por el vecino agranda la fila de la etiqueta y baja el control.
test("Campo apila sus filas arriba aunque su contenedor lo estire", () => {
  const clases = (p) => renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "E", ...p }, h(Entrada, { id: "x" }))).match(/^<div class="([^"]*)"/)[1].split(" ");
  assert.ok(clases({}).includes("content-start"));
  assert.ok(clases({ className: "md:col-span-2" }).includes("content-start"));
  // La vía de escape que documenta el fragmento: tiene que sustituir a `content-start`, no convivir con ella.
  const estirado = clases({ className: "content-stretch" });
  assert.ok(estirado.includes("content-stretch") && !estirado.includes("content-start"));
});
