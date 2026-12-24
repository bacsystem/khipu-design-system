import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #210: un control que no es un campo marca el foco de teclado con un contorno opaco, no con un anillo tenue.
const { CASILLA, FOCO_CONTORNO } = await cargarTsx("lib/estilos");
const { Casilla, Interruptor } = await cargarTsx("components/formularios/casilla");
const { GrupoOpciones } = await cargarTsx("components/formularios/opciones");
const { Calendario } = await cargarTsx("components/formularios/calendario");
const { TablaDatos } = await cargarTsx("components/datos/tabla-datos");
const { Input } = await cargarTsx("components/ui/input");

const CONTORNO = FOCO_CONTORNO.split(" ");
const clasesDe = (html, patron) => [...html.matchAll(patron)].map((m) => m[0].match(/ class="([^"]*)"/)[1].split(" "));
const conContorno = (lista, cuantos) => {
  assert.ok(lista.length >= cuantos, `${lista.length} < ${cuantos}`);
  for (const clases of lista) {
    for (const c of CONTORNO) assert.ok(clases.includes(c), c);
    assert.ok(!clases.includes("focus-visible:ring-acento/55") && !clases.includes("focus-visible:outline-none"), clases.join(" "));
  }
};

test("FOCO_CONTORNO es la receta del contrato y CASILLA la lleva", () => {
  assert.equal(FOCO_CONTORNO, "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring");
  for (const c of CONTORNO) assert.ok(CASILLA.split(" ").includes(c), c);
});

test("casilla, interruptor, radios y botones del calendario y de la tarjeta de la tabla pintan el contorno", () => {
  for (const invalido of [false, true]) {
    conContorno(clasesDe(renderToStaticMarkup(h(Casilla, { id: "x", etiqueta: "E", invalido })), /<span[^>]*role="checkbox"[^>]*>/g), 1);
    conContorno(clasesDe(renderToStaticMarkup(h(Interruptor, { id: "x", etiqueta: "E", invalido })), /<span[^>]*role="switch"[^>]*>/g), 1);
    const radios = renderToStaticMarkup(h(GrupoOpciones, { nombre: "n", invalido, opciones: [{ valor: "a", etiqueta: "A" }] }));
    conContorno(clasesDe(radios, /<span[^>]*role="radio"[^>]*>/g), 1);
  }
  const calendario = renderToStaticMarkup(h(Calendario, { valor: "2026-10-05", onCambio() {} }));
  conContorno(clasesDe(calendario, /<button[^>]*aria-label="Mes (?:anterior|siguiente)"[^>]*>/g), 2);
  conContorno(clasesDe(calendario.replace(/<button([^>]*)>Hoy</, "<hoy$1>Hoy<"), /<hoy[^>]*>/g), 1);
  const tabla = renderToStaticMarkup(h(TablaDatos, { columnas: [{ id: "n", titulo: "N" }], filas: [{ n: "a" }], clave: (f) => f.n, onFila() {}, tarjetaMovil: (f) => f.n }));
  conContorno(clasesDe(tabla, /<button[^>]*class="[^"]*text-left[^"]*"[^>]*>/g), 1);
});

test("ui/input con error muestra el contorno al enfocarlo, también en oscuro", () => {
  const clases = renderToStaticMarkup(h(Input, {})).match(/ class="([^"]*)"/)[1].split(" ");
  for (const c of [...CONTORNO.map((c) => `aria-invalid:${c}`), "dark:aria-invalid:focus-visible:border-destructive", "dark:aria-invalid:focus-visible:ring-destructive/15"]) {
    assert.ok(clases.includes(c), c);
  }
});

// El anillo del acento al 55 % mide ~1.15:1 sobre blanco: solo puede acompañar a un borde que cambia de color.
test("ningún control usa el anillo tenue como único foco", () => {
  const archivos = [...readdirSync("src/components", { recursive: true }).filter((f) => f.endsWith(".tsx")).map((f) => join("src/components", f)), "src/lib/estilos.ts"];
  for (const archivo of archivos) {
    for (const [cadena] of readFileSync(archivo, "utf8").matchAll(/"[^"\n]*"/g)) {
      if (!/ring-acento\/55/.test(cadena)) continue;
      assert.match(cadena, /focus(-visible|-within)?:border-acento-texto/, `${archivo}: ${cadena}`);
    }
  }
});
