// ChipFlotante: lo que pinta el servidor. El texto y el icono decorativo, el tono normal (tarjeta) y el destacado (acento
// pleno en los dos temas), y que la cadencia del vaivén sea la de FLOTACION.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CheckCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { cargarTsx } from "./cargar-tsx.mjs";

const { ChipFlotante } = await cargarTsx("components/patrones/chip-flotante");
const { FLOTACION } = await cargarTsx("lib/movimiento");

test("el vaivén por defecto sube 10 px en una ida y vuelta de 6 s", () => {
  assert.deepEqual({ ...FLOTACION }, { amplitud: 10, duracion: 6 });
});

test("pinta el texto con su icono decorativo, sobre la tarjeta", () => {
  const html = renderToStaticMarkup(createElement(ChipFlotante, { icon: CheckCircleIcon }, "Respuesta correcta"));
  assert.match(html, /data-slot="chip-flotante"/);
  assert.match(html, /Respuesta correcta/);
  assert.match(html, /<svg[^>]*aria-hidden="true"/);
  assert.match(html, /bg-card text-card-foreground ring-border/);
  assert.doesNotMatch(html, /bg-acento /);
});

test("destacado usa el acento pleno en los dos temas, también para el icono", () => {
  const html = renderToStaticMarkup(createElement(ChipFlotante, { icon: CheckCircleIcon, destacado: true }, "Nota 16/20"));
  assert.match(html, /bg-acento text-acento-texto ring-acento/);
  assert.match(html, /text-acento-texto"/);
  assert.doesNotMatch(html, /bg-card/);
});

test("sin icono no pinta ningún svg", () => {
  assert.doesNotMatch(renderToStaticMarkup(createElement(ChipFlotante, null, "Simulacro terminado")), /<svg/);
});
