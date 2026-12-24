// TarjetaEnlace (#128): un solo enlace que cubre la tarjeta, sin controles anidados dentro, y los controles propios por encima.
import assert from "node:assert/strict";
import { test } from "node:test";
import Link from "next/link.js";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { TarjetaEnlace } = await cargarTsx("components/patrones/tarjeta-enlace");
const pintar = (props) => renderToStaticMarkup(h(TarjetaEnlace, { titulo: "Facturación", href: "/facturas", ...props }));
const clases = (marcado, patron) => (marcado.match(patron)?.[1] ?? "").replaceAll("&amp;", "&").replaceAll("&#x27;", "'").split(" ");
const delEnlace = (marcado) => clases(marcado, /<a [^>]*class="([^"]*)"/);

test("el título es el único enlace y lleva a `href`, dentro de un encabezado de nivel 3", () => {
  const marcado = pintar({ descripcion: "Comprobantes y series", icono: "i" });
  assert.equal(marcado.match(/<a /g).length, 1);
  assert.match(marcado, /<h3[^>]*><a [^>]*href="\/facturas"[^>]*>Facturación<\/a><\/h3>/);
  assert.doesNotMatch(marcado, /<a [^>]*>[^<]*<(button|a|p|div)/);
  assert.match(pintar({ nivel: 2 }), /<h2[^>]*><a /);
});

test("el área del enlace cubre la tarjeta y el foco se ve alrededor de ella", () => {
  const enlace = delEnlace(pintar({}));
  for (const clase of ["after:absolute", "after:-inset-px", "after:content-['']", "focus-visible:after:outline-2"]) assert.ok(enlace.includes(clase), clase);
  assert.ok(!enlace.includes("relative"), "posicionar el enlace encoge su área a la del título");
  const tarjeta = clases(pintar({}), /^<div data-slot="tarjeta-enlace" class="([^"]*)"/);
  for (const clase of ["relative", "isolate"]) assert.ok(tarjeta.includes(clase), clase);
});

test("los controles de `accion` y de `children` quedan fuera del enlace y por encima de su área", () => {
  const marcado = pintar({ accion: h("button", { type: "button" }, "Archivar"), children: h("input", { type: "checkbox" }) });
  assert.match(marcado, /<\/a><\/h3>/);
  const enlaces = [...marcado.matchAll(/<a [^>]*>(.*?)<\/a>/g)];
  assert.equal(enlaces.length, 1);
  assert.doesNotMatch(enlaces[0][1], /<(button|input|a[ >])/);
  for (const patron of [/<div class="([^"]*)"><input/, /<div class="([^"]*)"><button/]) {
    const caja = clases(marcado, patron);
    for (const sufijo of ["relative", "z-10"]) assert.ok(caja.some((c) => c.startsWith("[&_:is(a,button,input,") && c.endsWith(`]:${sufijo}`)), `${patron} ${sufijo}`);
  }
});

test("`render` pone el enlace del router y conserva el título y las clases", () => {
  const marcado = pintar({ href: undefined, render: h(Link.default ?? Link, { href: "/empresas", prefetch: false }) });
  assert.match(marcado, /<a [^>]*href="\/empresas"[^>]*>Facturación<\/a>/);
  assert.ok(delEnlace(marcado).includes("after:absolute"));
});

test("el resto de props y `className` llegan a la tarjeta", () => {
  const marcado = pintar({ id: "modulo", className: "p-6" });
  assert.match(marcado, /^<div data-slot="tarjeta-enlace" class="[^"]*p-6[^"]*" id="modulo"/);
  assert.ok(!clases(marcado, /^<div data-slot="tarjeta-enlace" class="([^"]*)"/).includes("p-4"));
});
