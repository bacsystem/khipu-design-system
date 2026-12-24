import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #170: `Casilla` y la columna de selección de `TablaDatos` dibujan la misma caja.
const { CASILLA, FOCO_ERROR_CAMPO } = await cargarTsx("lib/estilos");
const { Casilla } = await cargarTsx("components/formularios/casilla");
const { TablaDatos } = await cargarTsx("components/datos/tabla-datos");

const casilla = (p) => renderToStaticMarkup(h(Casilla, { id: "x", etiqueta: "E", ...p }));
/** Las casillas de una tabla con la primera fila marcada: [«todo» (indeterminada), fila marcada, fila sin marcar]. */
const tabla = renderToStaticMarkup(
  h(TablaDatos, { columnas: [{ id: "n", titulo: "N" }], filas: [{ n: "a" }, { n: "b" }], clave: (f) => f.n, seleccion: { seleccionados: ["a"], onCambio() {} } }),
);
const cajas = (html) => [...html.matchAll(/<span[^>]*role="checkbox"[^>]*>/g)].map((m) => m[0]);
const clases = (caja) => caja.match(/ class="([^"]*)"/)[1].split(" ").sort();
const marcas = (html) => [...html.matchAll(/<span[^>]*data-(?:checked|indeterminate)=""[^>]*class="text-primary-foreground"[^>]*>.*?<\/span>/g)].map((m) => m[0]);

test("CASILLA es el dibujo de siempre", () => {
  assert.equal(
    CASILLA,
    "flex size-[18px] shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-input bg-card transition-colors duration-(--duracion-rapida) ease-salida outline-none focus-visible:ring-3 focus-visible:ring-acento/55 data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary",
  );
});

test("la columna de selección usa la receta tal cual", () => {
  const de = cajas(tabla);
  assert.ok(de.length >= 3);
  for (const caja of de) assert.deepEqual(clases(caja), CASILLA.split(" ").sort());
});

test("Casilla usa la receta más su margen, su borde de error y el foco con error, en cualquier estado", () => {
  const esperadas = [...CASILLA.split(" "), "mt-px", "aria-invalid:border-destructive", ...FOCO_ERROR_CAMPO.split(" ")].sort();
  for (const p of [{}, { checked: true }, { indeterminado: true }, { disabled: true }, { invalido: true }]) {
    assert.deepEqual(clases(cajas(casilla(p))[0]), esperadas, JSON.stringify(p));
  }
});

test("la marca es idéntica en las dos: check e indeterminada", () => {
  const [todo, fila] = marcas(tabla);
  assert.equal(marcas(casilla({ indeterminado: true }))[0], todo);
  assert.equal(marcas(casilla({ checked: true }))[0], fila);
});

test("las dos escriben la receta en la fuente y nadie vuelve a escribir la caja a mano", () => {
  const leer = (f) => readFileSync(join("src/components", f), "utf8");
  assert.match(leer("formularios/casilla.tsx"), /className=\{cn\(CASILLA,/);
  assert.match(leer("datos/tabla-datos.tsx"), /className=\{CASILLA\}/);
  // En cualquier orden y aunque haya otras clases en medio de la misma cadena.
  for (const archivo of readdirSync("src/components", { recursive: true }).filter((f) => f.endsWith(".tsx"))) {
    for (const [cadena] of leer(archivo).matchAll(/"[^"\n]*"/g)) {
      assert.ok(!(cadena.includes("rounded-[6px]") && cadena.includes("border-[1.5px]")), `${archivo}: ${cadena}`);
    }
  }
});
