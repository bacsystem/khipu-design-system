import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #251: foco visible del `Deslizador`; el de `Casilla` y `GrupoOpciones` está en foco-contorno.test.mjs.
const { Deslizador } = await cargarTsx("components/formularios/deslizador");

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
