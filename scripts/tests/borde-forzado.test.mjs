import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { cargarTsx } from "./cargar-tsx.mjs";

// #295: en colores forzados el sistema anula `ring-*` y `shadow-*` (son `box-shadow`): sin un borde real, un popup no tiene límite.
const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
const { BORDE_FORZADO, POPUP_LISTA } = await cargarTsx("lib/estilos");
const leer = (a) => readFileSync(join(RAIZ, a), "utf8");

/** Las cadenas de un fuente, sin contar las de los comentarios. */
function cadenas(fuente) {
  const sinComentarios = fuente.replace(/\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g, "");
  return sinComentarios.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? [];
}
const conBorde = (cadena) => cadena.includes("${BORDE_FORZADO}") || BORDE_FORZADO.split(" ").every((c) => cadena.slice(1, -1).split(/\s+/).includes(c));

test("BORDE_FORZADO es un borde real solo en colores forzados, y POPUP_LISTA lo lleva", () => {
  assert.equal(BORDE_FORZADO, "forced-colors:border forced-colors:border-solid");
  for (const c of BORDE_FORZADO.split(" ")) assert.ok(POPUP_LISTA.split(" ").includes(c), c);
});

// Cada superficie flotante, por una clase que solo lleva su contenedor.
const SUPERFICIES = {
  "src/components/ui/select.tsx": "p-1.5 text-popover-foreground",
  "src/components/ui/menu.tsx": "min-w-56 rounded-xl bg-popover",
  "src/components/ui/popover.tsx": "bg-popover p-3.5",
  "src/components/ui/hover-card.tsx": "bg-popover p-3 ",
  "src/components/ui/dialog.tsx": "pointer-events-auto relative flex",
  "src/components/ui/sheet.tsx": "fixed z-50 flex flex-col",
  "src/components/ui/drawer.tsx": "rounded-t-xl border-t",
  "src/components/datos/grafico.tsx": "pointer-events-none absolute top-10",
};

test("cada superficie flotante de `ui/` y `datos/` lleva el borde forzado", () => {
  for (const [archivo, marca] of Object.entries(SUPERFICIES)) {
    const suyas = cadenas(leer(archivo)).filter((c) => c.includes(marca));
    assert.equal(suyas.length, 1, `${archivo}: se esperaba una cadena con «${marca}»`);
    assert.ok(conBorde(suyas[0]), `${archivo} sin BORDE_FORZADO`);
  }
});

// Cuántas cadenas con `ring-border` y sin borde forzado puede tener cada archivo, y por qué. Un popup nuevo cambia la cuenta.
const SIN_BORDE = {
  "src/components/feedback/toast.tsx": 1, // ya tiene `border` real
  "src/components/patrones/aviso-responsivo.tsx": 1, // #295, la parte de `patrones/`: quitar al aplicarlo
  "src/components/patrones/burbuja.tsx": 2, // #296
  "src/components/patrones/chip-flotante.tsx": 1, // #296
  "src/components/nav/top-bar.tsx": 1, // #296
  "src/components/nav/selector-apariencia.tsx": 1, // #296
  "src/components/nav/theme-toggle.tsx": 1, // #296
  "src/components/navegacion/tabs.tsx": 1, // #296
  "src/lib/estilos.ts": 2, // ACCION_SECUNDARIA y BOTON_SECUNDARIO, #296
};

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(ruta).isDirectory() ? archivos(ruta) : /\.tsx?$/.test(n) ? [ruta] : [];
  });
}

test("ninguna otra cadena con `ring-border` se queda sin borde forzado", () => {
  const reales = {};
  for (const ruta of [...archivos(join(RAIZ, "src/components")), join(RAIZ, "src/lib/estilos.ts")]) {
    const n = cadenas(readFileSync(ruta, "utf8")).filter((c) => /[\s:"'`]ring-border(\/\d+)?(?![\w-])/.test(c) && !conBorde(c)).length;
    if (n > 0) reales[ruta.slice(RAIZ.length)] = n;
  }
  assert.deepEqual(reales, SIN_BORDE);
});
