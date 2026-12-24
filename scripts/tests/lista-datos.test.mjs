// `ListaDatos` (#222) se reparte según su contenedor. Sin DOM: se comprueban las clases; el reparto real se midió en un navegador.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { ListaDatos } = await cargarTsx("components/datos/lista-datos");

const datos = [{ etiqueta: "Hash", valor: "y4M8jW8Xp278K1aM02q19KjvO3k", mono: true }];
const clases = (html, etiqueta) => html.match(new RegExp(`<${etiqueta}[^>]*? class="([^"]*)"`))[1].replaceAll("&amp;", "&").split(" ");
const pintar = (props) => {
  const html = renderToStaticMarkup(h(ListaDatos, { datos, ...props }));
  return { html, dl: clases(html, "dl"), fila: clases(html, "div"), dt: clases(html, "dt"), dd: clases(html, "dd") };
};

test("ninguna clase depende del ancho de la ventana", () => {
  for (const columnas of [1, 2]) {
    const { html } = pintar({ columnas });
    assert.doesNotMatch(html, /[" ](max-)?(sm|md|lg|xl|2xl):/, `columnas ${columnas}`);
  }
});

test("el dl es el contenedor y sus filas lo consultan", () => {
  for (const [columnas, ancho] of [[1, "@sm/lista:"], [2, "@2xl/lista:"]]) {
    const { dl, fila } = pintar({ columnas });
    assert.ok(dl.includes("@container/lista"));
    const enLinea = fila.filter((c) => c.startsWith("@"));
    assert.deepEqual(enLinea, ["grid-cols-[minmax(120px,40%)_minmax(0,1fr)]", "items-baseline", "gap-x-4", "border-0", "pb-0"].map((c) => ancho + c));
  }
});

test("dos columnas caben según el contenedor y nunca son tres; una sola no las pone", () => {
  assert.ok(pintar({ columnas: 2 }).dl.includes("grid-cols-[repeat(auto-fill,minmax(min(100%,max(16rem,calc(50%-1rem))),1fr))]"));
  assert.ok(!pintar({}).dl.some((c) => c.startsWith("grid-cols")));
});

test("sin ancho dado no se queda en 0 ni se sale de su padre", () => {
  const { dl } = pintar({});
  for (const c of ["[contain-intrinsic-inline-size:16rem]", "max-w-full", "min-w-0"]) assert.ok(dl.includes(c), c);
});

test("un valor o una etiqueta largos se parten en vez de empujar el ancho", () => {
  const { fila, dt, dd } = pintar({});
  assert.ok(fila.includes("min-w-0"));
  for (const lista of [dt, dd]) {
    assert.ok(lista.includes("min-w-0"));
    assert.ok(lista.includes("wrap-anywhere"));
  }
});

test("className sigue llegando al dl y puede cambiar el ancho", () => {
  const { dl } = pintar({ className: "mt-4 max-w-md" });
  assert.ok(dl.includes("mt-4") && dl.includes("max-w-md") && !dl.includes("max-w-full"));
});
