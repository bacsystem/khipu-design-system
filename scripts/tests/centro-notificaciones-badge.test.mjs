// La campana de `CentroNotificaciones` (#171): punto o, con `mostrarCuenta`, cifra; las dos marcas son de `IndicadorBadge`.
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
/** Lo que hay dentro del botón, sin el dibujo del icono. */
const dentro = (html) => html.match(/<button[^>]*>(.*)<\/button>/)[1].replace(/<path[^>]*><\/path>/g, "");
/** Elementos pintados en rojo pleno: el punto o la cifra. */
const marcas = (html) => [...html.matchAll(/<span([^>]*class="(?:[^"]* )?bg-destructive(?: [^"]*)?"[^>]*)>([^<]*)<\/span>/g)].map((m) => ({ atributos: m[1], texto: m[2] }));

test("por defecto, un punto metido de IndicadorBadge y sin cifra, tenga 1 o 150 sin leer", () => {
  for (const sinLeer of [1, 150]) {
    for (const props of [{}, { mostrarCuenta: false }]) {
      const html = pintar(sinLeer, props);
      const [marca, ...otras] = marcas(html);
      assert.equal(otras.length, 0, "sin un punto propio además del del badge");
      assert.match(marca.atributos, /data-slot="indicador-badge-marca"/);
      assert.match(marca.atributos, /aria-hidden="true"/);
      assert.match(marca.atributos, /data-sin-leer=""/);
      const clases = marca.atributos.match(/class="([^"]*)"/)[1].split(" ");
      for (const clase of ["absolute", "top-1", "right-1", "size-2", "ring-2", "ring-card", "bg-destructive"]) assert.ok(clases.includes(clase), clase);
      assert.equal(marca.texto, "");
      // El envoltorio ocupa el botón: la campana y el punto quedan donde estaban.
      assert.match(dentro(html), /^<span data-slot="indicador-badge" class="relative inline-flex shrink-0 size-full items-center justify-center"><svg [^>]*class="size-4"><\/svg><span /);
    }
  }
});

test("con `mostrarCuenta` hay una sola marca, la de IndicadorBadge, con la cifra", () => {
  for (const [sinLeer, texto] of [[1, "1"], [3, "3"], [99, "99"], [150, "99+"]]) {
    const html = pintar(sinLeer, { mostrarCuenta: true });
    const [marca, ...otras] = marcas(html);
    assert.equal(otras.length, 0, "ningún punto además de la cifra");
    assert.match(marca.atributos, /data-slot="indicador-badge-marca"/);
    assert.match(marca.atributos, /aria-hidden="true"/);
    assert.equal(marca.texto, texto);
  }
});

test("con `mostrarCuenta` el badge ocupa el botón y conserva `data-sin-leer` sin añadir caja", () => {
  const html = pintar(2, { mostrarCuenta: true, className: "ml-auto" });
  assert.match(html, /^<button[^>]*class="[^"]*ml-auto[^"]*"[^>]*><span data-sin-leer="" class="contents"><span data-slot="indicador-badge" class="relative inline-flex shrink-0 size-full items-center justify-center">/);
});

test("desde dos cifras la marca va más adentro que con una, para no salirse de una barra con 12 px de margen", () => {
  const caja = (sinLeer) => pintar(sinLeer, { mostrarCuenta: true }).match(/data-slot="indicador-badge" class="([^"]*)"/)[1].split(" ");
  for (const sinLeer of [1, 9]) {
    assert.ok(caja(sinLeer).includes("size-full"), `${sinLeer}: ocupa el botón entero`);
    assert.ok(!caja(sinLeer).some((c) => /^(mr|pl)-/.test(c)), `${sinLeer}: sin desplazar`);
  }
  for (const sinLeer of [10, 99, 100, 150]) {
    for (const clase of ["mr-1.5", "w-[calc(100%-0.375rem)]", "pl-1.5", "h-full"]) assert.ok(caja(sinLeer).includes(clase), `${sinLeer}: ${clase}`);
  }
});

test("el nombre accesible es el mismo con y sin la cifra, y la dice una sola vez", () => {
  const con = pintar(150, { mostrarCuenta: true });
  for (const html of [con, pintar(150)]) {
    assert.match(boton(html), /aria-label="Notificaciones, 150 sin leer"/);
    assert.doesNotMatch(boton(html), /aria-labelledby/);
  }
  for (const html of [con, pintar(150)]) assert.doesNotMatch(html, /novedad/i, "el badge no añade su propio texto");
});

test("sin pendientes no hay marca ni `data-sin-leer`", () => {
  for (const props of [{}, { mostrarCuenta: true }]) {
    const html = pintar(0, props);
    assert.equal(marcas(html).length, 0);
    assert.doesNotMatch(html, /data-sin-leer|indicador-badge-marca/);
    assert.match(boton(html), /aria-label="Notificaciones"/);
  }
});
