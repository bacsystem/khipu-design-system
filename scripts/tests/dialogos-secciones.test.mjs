// #107: el pie de diálogo parte sus botones en varias líneas y CabeceraSeccion puede bajar de nivel de encabezado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { PieDialogo } = await cargarTsx("components/patrones/cabecera-dialogo");
const { CabeceraSeccion } = await cargarTsx("components/patrones/cabecera-seccion");

const botones = [h("button", { key: "a" }, "Cancelar"), h("button", { key: "b" }, "Guardar")];
const grupo = (props) => renderToStaticMarkup(h(PieDialogo, props, botones)).match(/<div class="([^"]*)"><button/)[1].split(" ");

test("PieDialogo: el grupo de botones hace wrap, encoge con el diálogo y queda a la derecha", () => {
  for (const props of [{}, { izquierda: h("a", { href: "#" }, "Ayuda") }]) {
    for (const clase of ["flex", "flex-wrap", "min-w-0", "justify-end", "ml-auto"]) assert.ok(grupo(props).includes(clase), clase);
  }
});

test("CabeceraSeccion: el título es h2 por defecto y baja a h3 o h4 con `nivel`", () => {
  const pintar = (nivel) => renderToStaticMarkup(h(CabeceraSeccion, { icon: () => null, titulo: "Series", nivel }));
  for (const [nivel, etiqueta] of [[undefined, "h2"], [2, "h2"], [3, "h3"], [4, "h4"]]) {
    assert.match(pintar(nivel), new RegExp(`<${etiqueta} class="text-titulo text-foreground">Series</${etiqueta}>`));
  }
});
