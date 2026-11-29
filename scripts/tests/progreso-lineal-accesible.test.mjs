// ProgresoLineal deja pasar el texto que anuncia el lector de pantalla (aria-valuetext) y un nombre accesible: sin ellos anunciaba solo el porcentaje.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { ProgresoLineal } = await cargarTsx("components/feedback/progreso");
const html = (props) => renderToStaticMarkup(createElement(ProgresoLineal, props));
const atributo = (marcado, nombre) => marcado.match(new RegExp(`${nombre}="([^"]*)"`))?.[1];

test("con textoAccesible, aria-valuetext es ese texto y no el porcentaje", () => {
  const salida = html({ valor: 40, textoAccesible: "12 de 30 documentos" });
  assert.equal(atributo(salida, "aria-valuetext"), "12 de 30 documentos");
  assert.equal(atributo(salida, "aria-valuenow"), "40");
});

test("sin textoAccesible se queda el porcentaje que anuncia base-ui", () => {
  const salida = html({ valor: 40 });
  assert.equal(atributo(salida, "aria-valuetext"), "40%");
});

test("nombreAccesible pone el aria-label de la barra, y sin él no hay aria-label", () => {
  assert.equal(atributo(html({ valor: 10, nombreAccesible: "Documentos del mes" }), "aria-label"), "Documentos del mes");
  assert.equal(atributo(html({ valor: 10 }), "aria-label"), undefined);
});

test("el valor visible y su <span role=presentation> de base-ui se conservan", () => {
  const salida = html({ valor: 64, etiqueta: "Subiendo", textoAccesible: "64 de 100" });
  assert.match(salida, /role="presentation"/);
  assert.match(salida, /Subiendo/);
});

test("funciona también en el estado indeterminado (sin valor): el texto accesible sigue", () => {
  const salida = html({ valor: null, textoAccesible: "Enviando lote" });
  assert.equal(atributo(salida, "aria-valuetext"), "Enviando lote");
});
