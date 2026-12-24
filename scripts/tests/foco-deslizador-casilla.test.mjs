import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #251: foco visible del `Deslizador` y foco con error de `Casilla` y `GrupoOpciones`.
const { FOCO_ERROR_CAMPO } = await cargarTsx("lib/estilos");
const { Deslizador } = await cargarTsx("components/formularios/deslizador");
const { Casilla } = await cargarTsx("components/formularios/casilla");
const { GrupoOpciones } = await cargarTsx("components/formularios/opciones");

const clasesDe = (html, patron) => [...html.matchAll(patron)].map((m) => m[0].match(/ class="([^"]*)"/)[1].split(" "));

test("Deslizador: cada manija pinta el contorno cuando su input tiene el foco de teclado", () => {
  for (const valor of [1, [1, 2]]) {
    const html = renderToStaticMarkup(h(Deslizador, { etiqueta: "Monto", valor, onCambio() {} }));
    const manijas = clasesDe(html, /<div[^>]*data-index="-?\d"[^>]*>/g);
    assert.equal(manijas.length, [valor].flat().length);
    for (const clases of manijas) {
      for (const c of ["outline-2", "outline-solid", "outline-offset-2", "outline-ring"]) assert.ok(clases.includes(`has-[:focus-visible]:${c}`), c);
    }
  }
});

test("Casilla con error: el mismo contorno de foco que CAMPO", () => {
  const [clases] = clasesDe(renderToStaticMarkup(h(Casilla, { id: "x", etiqueta: "E", invalido: true })), /<span[^>]*role="checkbox"[^>]*>/g);
  for (const c of FOCO_ERROR_CAMPO.split(" ")) assert.ok(clases.includes(c), c);
});

// El radio no lleva `aria-invalid`: las clases con ese prefijo no se aplicarían nunca.
test("GrupoOpciones: el contorno va en cada radio solo cuando hay error", () => {
  const radios = (invalido) =>
    clasesDe(renderToStaticMarkup(h(GrupoOpciones, { nombre: "n", invalido, opciones: [{ valor: "a", etiqueta: "A" }] })), /<span[^>]*role="radio"[^>]*>/g)[0];
  for (const c of FOCO_ERROR_CAMPO.split(" ").map((c) => c.replace("aria-invalid:", ""))) {
    assert.ok(radios(true).includes(c), c);
    assert.ok(!radios(false).includes(c), c);
  }
});
