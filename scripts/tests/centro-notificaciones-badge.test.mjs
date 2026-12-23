// La campana de `CentroNotificaciones` pinta su contador con `IndicadorBadge` (#171), no con un badge propio.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { CentroNotificaciones } = await cargarTsx("components/nav/centro-notificaciones");

const pintar = (sinLeer, props = {}) =>
  renderToStaticMarkup(
    createElement(CentroNotificaciones, { notificaciones: Array.from({ length: sinLeer }, (_, i) => ({ id: `n${i}`, titulo: "t", fecha: "2026-09-15T13:00:00Z", leida: false })), ...props }),
  );
const boton = (html) => html.match(/<button[^>]*>/)[0];
/** Elementos pintados en rojo pleno: la única marca de la campana. */
const marcas = (html) => [...html.matchAll(/<span([^>]*class="(?:[^"]* )?bg-destructive(?: [^"]*)?"[^>]*)>([^<]*)<\/span>/g)].map((m) => ({ atributos: m[1], texto: m[2] }));

test("hay una sola marca, la de IndicadorBadge, con la cifra", () => {
  for (const [sinLeer, texto] of [[1, "1"], [3, "3"], [99, "99"], [150, "99+"]]) {
    const html = pintar(sinLeer);
    const [marca, ...otras] = marcas(html);
    assert.equal(otras.length, 0, "ningún punto propio además del badge");
    assert.match(marca.atributos, /data-slot="indicador-badge-marca"/);
    assert.match(marca.atributos, /aria-hidden="true"/);
    assert.equal(marca.texto, texto);
  }
});

test("el nombre accesible dice la cifra real una sola vez", () => {
  const html = pintar(150);
  assert.match(boton(html), /aria-label="Notificaciones, 150 sin leer"/);
  assert.doesNotMatch(boton(html), /aria-labelledby/);
  assert.doesNotMatch(html, /novedad/i, "el badge no añade su propio texto");
});

test("sin pendientes no hay marca", () => {
  const html = pintar(0);
  assert.equal(marcas(html).length, 0);
  assert.doesNotMatch(html, /indicador-badge-marca/);
  assert.match(boton(html), /aria-label="Notificaciones"/);
});

test("el badge va dentro del botón: `className` sigue en el elemento que ocupa el sitio", () => {
  const html = pintar(2, { className: "ml-auto" });
  assert.match(html, /^<button[^>]*class="[^"]*ml-auto[^"]*"[^>]*><span data-slot="indicador-badge"/);
  // Ocupa el botón entero: en el tamaño del icono, la cifra lo taparía.
  assert.match(html, /<span data-slot="indicador-badge" class="relative inline-flex shrink-0 size-full items-center justify-center">/);
});
