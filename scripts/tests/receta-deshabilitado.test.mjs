// `DESHABILITADO` se escribe una sola vez y la usan los campos y `BotonCerrar` (#346).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { DESHABILITADO, CAMPO_BASE, SELECT_NATIVO } = await cargarTsx("lib/estilos");
const { BotonCerrar } = await cargarTsx("components/ui/boton-cerrar");
const fuente = (ruta) => readFileSync(fileURLToPath(new URL(`../../src/${ruta}`, import.meta.url)), "utf8");

const receta = (DESHABILITADO ?? "").split(" ").filter(Boolean);
const clasesDeCerrar = (props) => (renderToStaticMarkup(h(BotonCerrar, props)).match(/ class="([^"]*)"/)?.[1] ?? "").split(" ");

test("DESHABILITADO se exporta con el cursor y un atenuado", () => {
  assert.ok(receta.includes("disabled:cursor-not-allowed"), DESHABILITADO);
  assert.ok(receta.some((c) => c.startsWith("disabled:opacity-")), DESHABILITADO);
});

test("CAMPO_BASE y SELECT_NATIVO llevan cada clase de la receta", () => {
  assert.ok(receta.length > 0);
  for (const [nombre, clases] of [["CAMPO_BASE", CAMPO_BASE], ["SELECT_NATIVO", SELECT_NATIVO]]) {
    for (const c of receta) assert.ok(clases.split(" ").includes(c), `${nombre}: ${c}`);
  }
});

test("BotonCerrar lleva la receta, y con `heredarColor` atenúa al 40 %", () => {
  assert.ok(receta.length > 0);
  for (const tamano of ["default", "sm"]) {
    const clases = clasesDeCerrar({ tamano, disabled: true });
    for (const c of receta) assert.ok(clases.includes(c), `${tamano}: ${c}`);
    const heredado = clasesDeCerrar({ tamano, disabled: true, heredarColor: true });
    assert.ok(heredado.includes("disabled:opacity-40") && !heredado.includes("disabled:opacity-60"), `${tamano} heredado`);
  }
});

test("el texto de la receta está escrito una sola vez en estilos.ts y ninguna en BotonCerrar", () => {
  const veces = (ruta) => fuente(ruta).split("disabled:cursor-not-allowed disabled:opacity-60").length - 1;
  assert.equal(veces("lib/estilos.ts"), 1);
  assert.equal(veces("components/ui/boton-cerrar.tsx"), 0);
});
