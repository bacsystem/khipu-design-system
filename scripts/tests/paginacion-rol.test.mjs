import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { PaginationLink, PaginationNext, PaginationPrevious } = await cargarTsx("components/ui/pagination");

const pintar = (Componente, props) => renderToStaticMarkup(h(Componente, props, "2"));
const clases = (html) => html.match(/ class="([^"]*)"/)[1].split(" ").sort();

test("con href es un enlace: sin role de botón ni tabindex añadido", () => {
  for (const [Componente, props] of [
    [PaginationLink, { href: "/p/2" }],
    [PaginationLink, { href: "" }],
    [PaginationLink, { href: "/p/2", isActive: true }],
    [PaginationPrevious, { href: "/p/1" }],
    [PaginationNext, { href: "/p/3" }],
  ]) {
    const html = pintar(Componente, props);
    assert.match(html, /^<a [^>]*href="/);
    assert.doesNotMatch(html, /role=|tabindex=|type="button"/i);
    assert.match(html, /data-slot="pagination-link"/);
  }
});

test("sin href sigue siendo un botón al que se llega con el teclado", () => {
  const html = pintar(PaginationLink, { onClick() {} });
  assert.match(html, /^<a [^>]*role="button"/);
  assert.match(html, /tabindex="0"/);
});

test("el enlace conserva página actual, nombre y atributos propios", () => {
  assert.match(pintar(PaginationLink, { href: "/p/2", isActive: true }), /aria-current="page".*data-active="true"/);
  assert.doesNotMatch(pintar(PaginationLink, { href: "/p/2" }), /aria-current/);
  assert.match(pintar(PaginationPrevious, { href: "/p/1" }), /aria-label="Ir a la página anterior"/);
  assert.match(pintar(PaginationNext, { href: "/p/3", "aria-label": "Next" }), /aria-label="Next"/);
  assert.match(pintar(PaginationLink, { href: "/p/2", rel: "next", "data-x": "1" }), /rel="next" data-x="1"/);
});

test("enlace y botón se ven igual, en cada variante y tamaño", () => {
  for (const props of [{}, { isActive: true }, { size: "default" }, { className: "pl-1.5! mi-clase" }]) {
    const enlace = clases(pintar(PaginationLink, { ...props, href: "/p/2" }));
    assert.deepEqual(enlace, clases(pintar(PaginationLink, props)), JSON.stringify(props));
    assert.ok(enlace.includes(props.size ? "h-control" : "size-control"));
  }
});
