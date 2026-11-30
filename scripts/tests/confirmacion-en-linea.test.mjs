// ConfirmacionEnLinea: el disparador («Revocar») es el mismo botón neutro que las demás acciones de una fila (ACCION_SECUNDARIA, h-control); el rojo queda solo en el botón que
// confirma («Sí, revocar», BOTON_DESTRUCTIVO) y «Cancelar» es neutro.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { ConfirmacionEnLinea } = await cargarTsx("components/patrones/confirmacion-en-linea");
const { ACCION_SECUNDARIA, BOTON_DESTRUCTIVO } = await cargarTsx("lib/estilos");

const FUENTE = readFileSync(fileURLToPath(new URL("../../src/components/patrones/confirmacion-en-linea.tsx", import.meta.url)), "utf8").replaceAll("\r\n", "\n");
const marcado = renderToStaticMarkup(createElement(ConfirmacionEnLinea, { etiqueta: "Revocar", pregunta: "¿Revocar?", confirmar: "Sí, revocar", onConfirmar: async () => {} }));
const clasesDe = (texto) => marcado.match(new RegExp(`<button[^>]*class="([^"]*)"[^>]*>(?:<[^>]*>)*${texto}`))?.[1] ?? "";

test("el disparador es la receta de acción secundaria, neutra y de altura de control", () => {
  const clases = clasesDe("Revocar");
  assert.equal(clases, ACCION_SECUNDARIA);
  assert.match(clases, /\bh-control\b/);
});

test("el disparador no lleva ninguna clase de color destructivo", () => {
  assert.doesNotMatch(clasesDe("Revocar"), /destructive/);
  assert.doesNotMatch(ACCION_SECUNDARIA, /destructive/);
});

test("el botón que confirma es el destructivo, y «Cancelar» y el disparador son el neutro (la fuente, porque la confirmación solo se ve tras pulsar)", () => {
  const confirmar = FUENTE.match(/onClick=\{ejecutar\}\s+className=\{([A-Z_]+)\}/)?.[1];
  const cancelar = FUENTE.match(/onClick=\{\(\) => setAbierto\(false\)\}\s+className=\{([A-Z_]+)\}/)?.[1];
  const disparador = FUENTE.match(/onClick=\{\(\) => setAbierto\(true\)\}\s+className=\{([A-Z_]+)\}/)?.[1];
  assert.equal(confirmar, "BOTON_DESTRUCTIVO");
  assert.equal(cancelar, "ACCION_SECUNDARIA");
  assert.equal(disparador, "ACCION_SECUNDARIA");
  assert.match(BOTON_DESTRUCTIVO, /bg-destructive/);
});

test("ya no define una receta propia de color destructivo suelto ni un hover sin habilitar", () => {
  assert.doesNotMatch(FUENTE, /text-destructive-texto hover:/);
  assert.doesNotMatch(FUENTE, /(^|[\s"`])hover:/m);
});
