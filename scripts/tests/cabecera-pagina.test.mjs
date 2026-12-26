// `CabeceraPagina` con `nivel` (#338): el encabezado cambia, el aspecto no.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { CabeceraPagina } = await cargarTsx("components/patrones/cabecera-pagina");
const pintar = (props) => renderToStaticMarkup(createElement(CabeceraPagina, { titulo: "Equipo", ...props }));

test("sin `nivel` el título es el h1 de siempre", () => {
  assert.match(pintar(), /<h1 class="text-titulo-pagina font-semibold text-foreground">Equipo<\/h1>/);
});

for (const nivel of [1, 2, 3, 4, 5, 6]) {
  test(`con nivel ${nivel} el título es un h${nivel} y lo demás no cambia`, () => {
    assert.equal(pintar({ nivel }), pintar().replaceAll("h1", `h${nivel}`));
    assert.equal(pintar({ nivel }).split(`<h${nivel} `).length, 2);
  });
}

test("la página «Cabeceras» de la demo tiene un solo h1", async () => {
  const { default: Pagina } = await cargarTsx("app/(docs)/componentes/cabeceras/page");
  assert.equal(renderToStaticMarkup(createElement(Pagina)).split("<h1").length, 2);
});
