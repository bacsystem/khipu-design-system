import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { PaginationLink, PaginationNext, PaginationPrevious } = await cargarTsx("components/ui/pagination");

const pintar = (Componente, props) => renderToStaticMarkup(h(Componente, props, "2"));
const clases = (html) => html.match(/ class="([^"]*)"/)[1].split(" ");

/** El `<a>` que se le entrega a React, con sus manejadores (el HTML de servidor no los lleva). */
function elemento(props) {
  const salida = PaginationLink(props);
  return salida.type === "a" ? salida : salida.props.render;
}

const ENLACES = [
  [PaginationLink, { href: "/p/2" }],
  [PaginationPrevious, { href: "/p/1" }],
  [PaginationNext, { href: "/p/3" }],
];

test("deshabilitado: sin href, fuera del tabulador y anunciado como enlace deshabilitado", () => {
  for (const [Componente, props] of ENLACES) {
    const html = pintar(Componente, { ...props, deshabilitado: true });
    assert.doesNotMatch(html, /href=/);
    assert.match(html, /aria-disabled="true"/);
    assert.match(html, /tabindex="-1"/i);
    assert.match(html, /role="link"/);
    assert.doesNotMatch(html, /deshabilitado=/);
    assert.ok(clases(html).includes("opacity-50"));
  }
});

test("deshabilitado gana a lo que pase quien llama", () => {
  const html = pintar(PaginationLink, { href: "/p/2", deshabilitado: true, tabIndex: 0, "aria-disabled": false });
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /tabindex="-1"/i);
});

test("deshabilitado conserva el role de quien llama", () => {
  const html = pintar(PaginationLink, { href: "/p/2", role: "menuitem", deshabilitado: true });
  assert.match(html, /role="menuitem"/);
  assert.doesNotMatch(html, /role="link"/);
  assert.match(html, /aria-disabled="true"/);
});

test("deshabilitado no ejecuta onClick, ni como enlace ni como botón", () => {
  const onClick = () => {};
  for (const props of [{ href: "/p/2", onClick }, { onClick }]) {
    assert.equal(elemento({ ...props, deshabilitado: true }).props.onClick, undefined);
    assert.equal(elemento(props).props.onClick, onClick);
  }
});

test("sin href sigue siendo un botón, deshabilitado y fuera del tabulador", () => {
  const html = pintar(PaginationLink, { onClick() {}, deshabilitado: true });
  assert.match(html, /role="button"/);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /tabindex="-1"/i);
  assert.match(html, /data-disabled/);
  assert.ok(clases(html).includes("opacity-50"));
});

test("habilitar y deshabilitar no cambia de elemento, así que el foco no se pierde", () => {
  for (const props of [{ href: "/p/2" }, { onClick() {} }]) {
    assert.equal(PaginationLink({ ...props, deshabilitado: true }).type, PaginationLink(props).type);
  }
});

test("sin deshabilitado no cambia nada", () => {
  for (const [Componente, props] of [...ENLACES, [PaginationLink, {}]]) {
    const html = pintar(Componente, props);
    assert.equal(pintar(Componente, { ...props, deshabilitado: false }), html);
    assert.doesNotMatch(html, /aria-disabled=|role="link"|tabindex="-1"/i);
    assert.ok(!clases(html).includes("opacity-50"));
  }
  assert.match(pintar(PaginationLink, { href: "/p/2" }), /href="\/p\/2"/);
  assert.match(pintar(PaginationLink, { href: "/p/2", role: "menuitem" }), /role="menuitem"/);
});
