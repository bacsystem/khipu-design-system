// Escala display (landing y páginas públicas): los tokens `text-display*` de theme.css, sus recetas en lib/estilos y que `cn` y
// `check:tipografia` los traten como tamaños de la escala.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { cn } from "../../src/lib/utils.ts";
import { TITULO_DISPLAY, TITULO_DISPLAY_SECCION } from "../../src/lib/estilos.ts";
import { revisarTexto } from "../verificar-tipografia.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const leer = (ruta) => readFileSync(join(RAIZ, ruta), "utf8").replaceAll("\r\n", "\n");
const TEMA = leer("src/styles/theme.css");
const REM = 16;

/** Valor de `--<nombre>` en theme.css. */
function token(nombre) {
  const valor = TEMA.match(new RegExp(`--${nombre}:\\s*([^;]+);`))?.[1];
  assert.ok(valor, `falta --${nombre}`);
  return valor.trim();
}

/** Tamaño en px de un `clamp(min, Arem + Bvw, max)` con una ventana de `ancho` px y la raíz a `rem` px (16 = sin zoom). */
function tamano(clamp, ancho, rem = REM) {
  const m = clamp.match(/^clamp\(([\d.]+)rem,\s*([\d.]+)rem \+ ([\d.]+)vw,\s*([\d.]+)rem\)$/);
  assert.ok(m, `clamp con la forma «min, Nrem + Mvw, max»: ${clamp}`);
  const [minimo, base, vw, maximo] = m.slice(1).map(Number);
  return Math.min(maximo * rem, Math.max(minimo * rem, base * rem + (vw * ancho) / 100));
}

test("text-display: 36 px en un móvil, 60 px desde 1024 px, crece en medio; 800 y tracking ajustado", () => {
  const valor = token("text-display");
  assert.equal(tamano(valor, 360), 36);
  assert.equal(tamano(valor, 480), 36);
  assert.ok(tamano(valor, 768) > 40 && tamano(valor, 768) < 56, "a 768 px va entre los dos extremos");
  assert.ok(Math.abs(tamano(valor, 1024) - 60) < 0.5);
  assert.equal(tamano(valor, 1440), 60);
  assert.equal(token("text-display--line-height"), "1.05");
  assert.equal(token("text-display--letter-spacing"), "-0.025em");
  assert.equal(token("text-display--font-weight"), "800");
});

test("text-display-seccion: 28 px en un móvil, 42 px desde unos 1025 px, crece en medio; 700 y tracking ajustado", () => {
  const valor = token("text-display-seccion");
  assert.equal(tamano(valor, 320), 28);
  assert.equal(tamano(valor, 480), 28);
  assert.ok(tamano(valor, 768) > 33 && tamano(valor, 768) < 37, "a 768 px va entre los dos extremos");
  assert.ok(Math.abs(tamano(valor, 1024) - 42) < 0.5);
  assert.equal(tamano(valor, 1440), 42);
  assert.equal(token("text-display-seccion--line-height"), "1.15");
  assert.equal(token("text-display-seccion--letter-spacing"), "-0.025em");
  assert.equal(token("text-display-seccion--font-weight"), "700");
});

test("las recetas usan la fuente de títulos y su token; la de sección reparte las líneas", () => {
  const display = TITULO_DISPLAY.split(" ");
  const seccion = TITULO_DISPLAY_SECCION.split(" ");
  assert.ok(display.includes("font-heading") && display.includes("text-display"), TITULO_DISPLAY);
  assert.ok(seccion.includes("font-heading") && seccion.includes("text-display-seccion") && seccion.includes("text-balance"), TITULO_DISPLAY_SECCION);
});

test("las dos recetas cortan palabras largas sin depender del idioma: wrap-anywhere, y el guion con hyphens-auto", () => {
  for (const receta of [TITULO_DISPLAY, TITULO_DISPLAY_SECCION]) {
    const clases = receta.split(" ");
    // `wrap-break-word` no basta: no reduce el ancho mínimo dentro de un grid o flex y, sin `lang`, la palabra se sale a 320 px.
    assert.ok(clases.includes("wrap-anywhere"), receta);
    assert.ok(!clases.includes("wrap-break-word"), receta);
    assert.ok(clases.includes("hyphens-auto"), receta);
  }
});

test("con zoom, mínimo y máximo escalan: a 1280 px y la raíz al 200 % el hero crece ×1.43 y llega a ×2 hacia el 340 %", () => {
  const valor = token("text-display");
  assert.equal(Math.round((tamano(valor, 1280, 32) / tamano(valor, 1280)) * 100) / 100, 1.43);
  assert.ok(tamano(valor, 1280, 16 * 3.3) < 120, "al 330 % todavía no duplica");
  assert.ok(tamano(valor, 1280, 16 * 3.4) >= 120, "al 340 % ya duplica");
});

test("cn trata text-display y text-display-seccion como tamaño, no como color", () => {
  assert.equal(cn(TITULO_DISPLAY, "text-foreground"), `${TITULO_DISPLAY} text-foreground`);
  assert.equal(cn(TITULO_DISPLAY_SECCION, "text-foreground"), `${TITULO_DISPLAY_SECCION} text-foreground`);
  assert.equal(cn("text-display", "text-display-seccion"), "text-display-seccion");
});

test("check:tipografia acepta la escala display", () => {
  assert.deepEqual(revisarTexto('"font-heading text-display text-display-seccion"', "src/app/ejemplos/x.tsx"), []);
});

test("la galería muestra los dos títulos display en <p>, fuera de los niveles de título de sus secciones", () => {
  const galeria = leer("src/app/(docs)/galeria/galeria.tsx");
  assert.match(galeria, /<p className=\{cn\(TITULO_DISPLAY, "text-foreground"\)\}>Interoperabilidad/);
  assert.match(galeria, /<p className=\{cn\(TITULO_DISPLAY_SECCION, "text-foreground"\)\}>/);
  assert.doesNotMatch(galeria, /<h[1-6] className=\{cn\(TITULO_DISPLAY/);
});
