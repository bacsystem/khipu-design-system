import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #263: los dos indicadores del error y del foco se tienen que distinguir en los controles de selección.
const { Interruptor } = await cargarTsx("components/formularios/casilla");
const { GrupoOpciones } = await cargarTsx("components/formularios/opciones");

const clases = (html, rol) => html.match(new RegExp(`<span[^>]*role="${rol}"[^>]*>`))[0].match(/ class="([^"]*)"/)[1].split(" ");

test("Interruptor con error: el contorno de foco se separa 4 px para no pegarse al anillo rojo", () => {
  const c = clases(renderToStaticMarkup(h(Interruptor, { id: "x", etiqueta: "E", invalido: true })), "switch");
  assert.ok(c.includes("aria-invalid:focus-visible:outline-offset-4"), c.join(" "));
  // La separación mayor es solo del error: sin él sigue la de `FOCO_CONTORNO`.
  assert.ok(c.includes("focus-visible:outline-offset-2") && !c.includes("focus-visible:outline-offset-4"), c.join(" "));
});

test("GrupoOpciones: el borde de error gana también en el radio marcado", () => {
  const radio = (invalido) => clases(renderToStaticMarkup(h(GrupoOpciones, { nombre: "n", invalido, valor: "a", onCambio() {}, opciones: [{ valor: "a", etiqueta: "A" }] })), "radio");
  assert.ok(radio(true).includes("data-checked:border-destructive") && !radio(true).includes("data-checked:border-primary"), radio(true).join(" "));
  assert.ok(radio(false).includes("data-checked:border-primary") && !radio(false).includes("data-checked:border-destructive"), radio(false).join(" "));
});
