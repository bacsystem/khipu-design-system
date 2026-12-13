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

/** Tamaño en px de un `clamp(min, Arem + Bvw, max)` con una ventana de `ancho` px. */
function tamano(clamp, ancho) {
  const m = clamp.match(/^clamp\(([\d.]+)rem,\s*([\d.]+)rem \+ ([\d.]+)vw,\s*([\d.]+)rem\)$/);
  assert.ok(m, `clamp con la forma «min, Nrem + Mvw, max»: ${clamp}`);
  const [minimo, base, vw, maximo] = m.slice(1).map(Number);
  return Math.min(maximo * REM, Math.max(minimo * REM, base * REM + (vw * ancho) / 100));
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

test("text-display-seccion: 30 px en un móvil, 36 px desde 768 px; 700 y tracking ajustado", () => {
  const valor = token("text-display-seccion");
  assert.equal(tamano(valor, 360), 30);
  assert.ok(Math.abs(tamano(valor, 480) - 30) < 0.5);
  assert.ok(Math.abs(tamano(valor, 768) - 36) < 0.5);
  assert.equal(tamano(valor, 1440), 36);
  assert.equal(token("text-display-seccion--line-height"), "1.15");
  assert.equal(token("text-display-seccion--letter-spacing"), "-0.025em");
  assert.equal(token("text-display-seccion--font-weight"), "700");
});

test("las recetas usan la fuente de títulos y su token; la de sección reparte las líneas", () => {
  assert.equal(TITULO_DISPLAY, "font-heading text-display");
  assert.equal(TITULO_DISPLAY_SECCION, "font-heading text-display-seccion text-balance");
});

test("cn trata text-display y text-display-seccion como tamaño, no como color", () => {
  assert.equal(cn(TITULO_DISPLAY, "text-foreground"), "font-heading text-display text-foreground");
  assert.equal(cn(TITULO_DISPLAY_SECCION, "text-foreground"), "font-heading text-display-seccion text-balance text-foreground");
  assert.equal(cn("text-display", "text-display-seccion"), "text-display-seccion");
});

test("check:tipografia acepta la escala display", () => {
  assert.deepEqual(revisarTexto('"font-heading text-display text-display-seccion"', "src/app/ejemplo/x.tsx"), []);
});

test("la galería muestra los dos títulos display con sus recetas", () => {
  const galeria = leer("src/app/ejemplo/galeria.tsx");
  assert.match(galeria, /<h2 className=\{cn\(TITULO_DISPLAY, "text-foreground"\)\}>/);
  assert.match(galeria, /<h3 className=\{cn\(TITULO_DISPLAY_SECCION, "text-foreground"\)\}>/);
});
