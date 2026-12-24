import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #273: en colores forzados el sistema anula el color del borde, el fondo y `box-shadow`; el foco de un campo y la opción resaltada
// tienen que ser además un contorno.
const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
const estilos = await cargarTsx("lib/estilos");
const clases = (texto) => texto.split(" ");
const forzado = (estado) => [`forced-colors:${estado}:outline-2`, `forced-colors:${estado}:outline-solid`];
const GRUPO = "has-[[data-grupo-control]:focus]";
/** ¿La clase marca ese estado de foco con el borde o el halo de acento, en cualquiera de sus formas? */
const marcaAcento = (clase, estado) => new RegExp(`^(?:dark:)?${estado}:(?:border-acento(?:-texto)?|ring-acento(?:/\\d+)?)$`).test(clase);

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(ruta).isDirectory() ? archivos(ruta) : /\.tsx?$/.test(n) ? [ruta] : [];
  });
}
const componentes = archivos(join(RAIZ, "src/components")).map((a) => ({ archivo: a.slice(RAIZ.length), fuente: readFileSync(a, "utf8") }));

test("las recetas de colores forzados son sus literales", () => {
  assert.equal(estilos.FOCO_FORZADO, "forced-colors:focus:outline-2 forced-colors:focus:outline-solid");
  assert.equal(estilos.FOCO_FORZADO_VISIBLE, "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid");
  assert.equal(estilos.OPCION_FORZADA, "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2");
});

test("cada receta de campo lleva el contorno de su estado de foco", () => {
  const esperado = { FOCO_CAMPO: "focus", FOCO_CAMPO_VISIBLE: "focus-visible", CAMPO_BASE: "focus", CAMPO: "focus", SELECT_NATIVO: "focus", GRUPO_CAMPO: GRUPO };
  for (const [receta, estado] of Object.entries(esperado)) for (const c of forzado(estado)) assert.ok(clases(estilos[receta]).includes(c), `${receta} no lleva ${c}`);
});

// Toda receta exportada que marque el foco con el borde o el halo de acento, también las que se añadan después.
test("ninguna receta de estilos.ts marca el foco solo con borde o halo de acento", () => {
  const malas = [];
  for (const [nombre, valor] of Object.entries(estilos)) {
    if (typeof valor !== "string") continue;
    for (const [estado, necesario] of [["focus", "focus"], ["focus-visible", "focus-visible"], ["focus-within", GRUPO]]) {
      const marca = clases(valor).some((c) => marcaAcento(c, estado));
      if (marca && !forzado(necesario).every((c) => clases(valor).includes(c))) malas.push(`${nombre} (${estado})`);
    }
  }
  assert.deepEqual(malas, []);
});

test("todo componente que escriba a mano el foco de un campo lleva también su contorno forzado", () => {
  // `focus-within` se cubre con el foco del control de dentro (`has-[input:focus]`), para no doblar el contorno de los botones.
  const CUBRE = { focus: /^focus$/, "focus-visible": /^focus-visible$/, "focus-within": /^has-\[.*:focus\]$/ };
  const malos = componentes
    .filter(({ fuente }) => {
      const lista = fuente.split(/[\s"'`]+/);
      return Object.entries(CUBRE).some(
        ([estado, cubre]) =>
          lista.some((c) => marcaAcento(c, estado)) &&
          !lista.some((c) => cubre.test(c.match(/^forced-colors:(.+):outline-solid$/)?.[1] ?? "")),
      );
    })
    .map((c) => c.archivo);
  assert.deepEqual(malos, []);
});

test("`ui/Input` y los ítems de `Menu` usan las recetas", () => {
  const leer = (a) => readFileSync(join(RAIZ, a), "utf8");
  for (const c of clases(estilos.FOCO_FORZADO_VISIBLE)) assert.ok(leer("src/components/ui/input.tsx").includes(`${c} `) || leer("src/components/ui/input.tsx").includes(`${c}"`), `ui/input no lleva ${c}`);
  assert.match(leer("src/components/ui/menu.tsx"), /const ITEM =\s*`\$\{OPCION_FORZADA\} /);
});

// Pendientes de `nav/` (#273, otro PR).
const OPCIONES_PENDIENTES = [
  "src/components/nav/selector-contexto.tsx",
];

// Aplicada de verdad: interpolada en una clase, como argumento de `cn` o escrita a mano. Un import o un comentario no cuentan.
const aplicaOpcionForzada = (fuente) =>
  /\$\{OPCION_FORZADA\}|\bcn\([^)]*\bOPCION_FORZADA\b|forced-colors:data-highlighted:outline-solid/.test(fuente.replace(/\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g, ""));

test("la guarda de opciones no da por aplicada la receta por un import o un comentario", () => {
  for (const si of ["`${OPCION_FORZADA} flex`", 'cn("flex", OPCION_FORZADA)', '"forced-colors:data-highlighted:outline-solid"']) assert.ok(aplicaOpcionForzada(si), si);
  for (const no of ['import { OPCION_FORZADA } from "@/lib/estilos";', "// OPCION_FORZADA", "/* ${OPCION_FORZADA} */", "{/* cn(OPCION_FORZADA) */}"]) assert.ok(!aplicaOpcionForzada(no), no);
});

test("toda opción resaltada con fondo (`data-highlighted:bg-*`) lleva también el contorno forzado", () => {
  // `ui/select.tsx` no lo necesita: sus opciones llevan `outline-hidden`, que en colores forzados ya se pinta.
  const malos = componentes
    .filter(({ archivo, fuente }) => archivo !== "src/components/ui/select.tsx" && /data-highlighted:bg-/.test(fuente) && !aplicaOpcionForzada(fuente))
    .map((c) => c.archivo);
  assert.deepEqual(malos, OPCIONES_PENDIENTES);
});

// #273, parte de `formularios/`: la guarda de arriba es por archivo; aquí va cada sitio.
test("StepperNumerico: los dos botones llevan el contorno forzado hacia dentro", async () => {
  const { StepperNumerico } = await cargarTsx("components/formularios/stepper-numerico");
  const html = renderToStaticMarkup(h(StepperNumerico, { id: "s", etiqueta: "Cantidad", valor: 1, onCambio() {} }));
  const botones = [...html.matchAll(/<button[^>]*class="([^"]*)"/g)].map((m) => clases(m[1]));
  assert.equal(botones.length, 2);
  for (const b of botones) for (const c of [...clases(estilos.FOCO_FORZADO_VISIBLE), "forced-colors:focus-visible:-outline-offset-2"]) assert.ok(b.includes(c), c);
});

test("EntradaHora: la ✕ y el botón de la lista llevan FOCO", async () => {
  const { EntradaHora } = await cargarTsx("components/formularios/entrada-hora");
  const html = renderToStaticMarkup(h(EntradaHora, { id: "h", valor: "10:00", limpiable: true, onCambio() {} }));
  const botones = [...html.matchAll(/<button[^>]*class="([^"]*)"/g)].map((m) => clases(m[1]));
  assert.equal(botones.length, 2);
  for (const b of botones) for (const c of clases(estilos.FOCO)) assert.ok(b.includes(c), c);
});
