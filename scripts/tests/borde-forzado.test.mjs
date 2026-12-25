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

/**
 * Las cadenas de un fuente, sin contar las de los comentarios. `enCn`: la cadena está en una llamada a `cn` que recibe `BORDE_FORZADO` como argumento
 * suelto (`cn("…", BORDE_FORZADO)`); condicionado (`x && BORDE_FORZADO`) no cuenta.
 */
function cadenas(fuente) {
  const sinComentarios = fuente.replace(/\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g, "");
  const PIEZAS = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\bcn\(|\(|\)|(?<=[(,]\s*)BORDE_FORZADO(?=\s*[,)])/g;
  const todas = [];
  const abiertas = [];
  for (const [pieza] of sinComentarios.matchAll(PIEZAS)) {
    if (pieza === "cn(" || pieza === "(") abiertas.push({ esCn: pieza === "cn(", receta: false, suyas: [] });
    else if (pieza === ")") {
      const llamada = abiertas.pop();
      if (llamada?.esCn && llamada.receta) for (const c of llamada.suyas) c.enCn = true;
      abiertas.at(-1)?.suyas.push(...(llamada?.suyas ?? []));
    } else if (pieza === "BORDE_FORZADO") {
      if (abiertas.length) abiertas.at(-1).receta = true;
    } else {
      const cadena = { texto: pieza, enCn: false };
      todas.push(cadena);
      abiertas.at(-1)?.suyas.push(cadena);
    }
  }
  return todas;
}
const conBorde = ({ texto, enCn }) => enCn || texto.includes("${BORDE_FORZADO}") || BORDE_FORZADO.split(" ").every((c) => texto.slice(1, -1).split(/\s+/).includes(c));

test("la guarda acepta la receta interpolada, escrita o como argumento de `cn`, y no si falta", () => {
  const ROTA = '"max-h-(--alto) shadow-md ring-1 ring-border"';
  const cubiertas = (fuente) => cadenas(fuente).filter((c) => c.texto.includes("ring-border")).map(conBorde);
  for (const si of [
    `cn(${ROTA}, BORDE_FORZADO)`,
    `cn(${ROTA}, ANIMACION_POPUP, BORDE_FORZADO, className)`,
    `cn(BORDE_FORZADO, abierto && ${ROTA})`,
    "`ring-1 ring-border ${BORDE_FORZADO}`",
    `"ring-1 ring-border ${BORDE_FORZADO}"`,
  ]) assert.deepEqual(cubiertas(si), [true], si);
  for (const no of [
    `cn(${ROTA}, className)`,
    `cn(${ROTA}, forzado && BORDE_FORZADO)`,
    `cn(${ROTA}) + cn("x", BORDE_FORZADO)`,
    `cn(${ROTA} /* , BORDE_FORZADO */)`,
    `cn(${ROTA}, "BORDE_FORZADO")`,
    `otra(${ROTA}, BORDE_FORZADO)`,
    `import { BORDE_FORZADO } from "@/lib/estilos";\n${ROTA}`,
  ]) assert.deepEqual(cubiertas(no), [false], no);
});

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
  "src/components/feedback/tooltip.tsx": "max-w-64 rounded-lg bg-foreground",
  "src/components/patrones/aviso-responsivo.tsx": "pointer-events-auto relative flex w-full flex-col",
};

test("cada superficie flotante lleva el borde forzado", () => {
  for (const [archivo, marca] of Object.entries(SUPERFICIES)) {
    const suyas = cadenas(leer(archivo)).filter((c) => c.texto.includes(marca));
    assert.equal(suyas.length, 1, `${archivo}: se esperaba una cadena con «${marca}»`);
    assert.ok(conBorde(suyas[0]), `${archivo} sin BORDE_FORZADO`);
  }
});

// Cuántas cadenas con `ring-border` y sin borde forzado puede tener cada archivo, y por qué. Un popup nuevo cambia la cuenta.
const SIN_BORDE = {
  "src/components/feedback/toast.tsx": 1, // ya tiene `border` real
  "src/components/patrones/burbuja.tsx": 2, // #296
  "src/components/patrones/chip-flotante.tsx": 1, // #296
  "src/components/nav/top-bar.tsx": 1, // #296
  "src/components/nav/selector-apariencia.tsx": 1, // #296
  "src/components/nav/theme-toggle.tsx": 1, // #296
  "src/components/navegacion/tabs.tsx": 1, // #296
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
    const n = cadenas(readFileSync(ruta, "utf8")).filter((c) => /[\s:"'`]ring-border(\/\d+)?(?![\w-])/.test(c.texto) && !conBorde(c)).length;
    if (n > 0) reales[ruta.slice(RAIZ.length)] = n;
  }
  assert.deepEqual(reales, SIN_BORDE);
});

// #296: los controles secundarios solo tenían `ring-1 ring-border`, y el segmento activo gana un borde de 2 px que el foco no debe tapar.
test("los botones secundarios llevan el borde forzado, y los segmentos meten el foco para no taparlo", async () => {
  const estilos = await cargarTsx("lib/estilos");
  for (const n of ["ACCION_SECUNDARIA", "BOTON_SECUNDARIO", "BOTON_SECUNDARIO_PIE"]) for (const c of BORDE_FORZADO.split(" ")) assert.ok(estilos[n].split(" ").includes(c), `${n} sin ${c}`);
  for (const n of ["SEGMENTO_BASE", "SEGMENTO"]) assert.ok(estilos[n].split(" ").includes("forced-colors:focus-visible:-outline-offset-5"), n);
});
