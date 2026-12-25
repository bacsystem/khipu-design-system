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

const OPCIONES_PENDIENTES = [];

// Aplicada de verdad: interpolada en una clase, como argumento de `cn` o escrita a mano. Un import o un comentario no cuentan.
const aplicaOpcionForzada = (fuente) =>
  /\$\{OPCION_FORZADA\}|\bcn\([^)]*\bOPCION_FORZADA\b|forced-colors:data-highlighted:outline-solid/.test(fuente.replace(/\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g, ""));

test("la guarda de opciones no da por aplicada la receta por un import o un comentario", () => {
  for (const si of ["`${OPCION_FORZADA} flex`", 'cn("flex", OPCION_FORZADA)', '"forced-colors:data-highlighted:outline-solid"']) assert.ok(aplicaOpcionForzada(si), si);
  for (const no of ['import { OPCION_FORZADA } from "@/lib/estilos";', "// OPCION_FORZADA", "/* ${OPCION_FORZADA} */", "{/* cn(OPCION_FORZADA) */}"]) assert.ok(!aplicaOpcionForzada(no), no);
});

test("toda opción resaltada con fondo (`data-highlighted:bg-*`) lleva también el contorno forzado", () => {
  const malos = componentes
    .filter(({ fuente }) => /data-highlighted:bg-/.test(fuente) && !aplicaOpcionForzada(fuente))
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

// #287: las opciones de `Select` se resaltan con `focus:bg-*`, así que la guarda de arriba no las ve. `outline-hidden` pinta en colores forzados
// un contorno en todas: solo la resaltada (`data-highlighted`) puede llevarlo.
test("en colores forzados solo la opción resaltada de `Select` lleva contorno", () => {
  const select = componentes.find((c) => c.archivo === "src/components/ui/select.tsx").fuente;
  // Toda la llamada a `cn`, no solo su primer argumento: un contorno añadido en otro también las pintaría todas.
  const llamada = select.match(/data-slot="select-item"\s+className=\{cn\(([\s\S]*?)\)\}\s+\{\.\.\.props\}/)?.[1] ?? "";
  const literal = /"([^"]*)"|'([^']*)'|`([^`]*)`/g;
  const lista = [...llamada.matchAll(literal)].flatMap((m) => clases(m[1] ?? m[2] ?? m[3]));
  // Fuera de los literales solo queda `className`: una receta pasada por nombre no se podría revisar aquí.
  const sobra = llamada.replace(literal, "").replace(/[\s,]/g, "");
  assert.equal(sobra, "className", `fuera de los literales del \`cn\` solo puede ir \`className\`; queda: ${sobra}`);
  assert.ok(lista.includes("${OPCION_FORZADA}"), "la resaltada no lleva OPCION_FORZADA");
  assert.ok(lista.includes("outline-none"), llamada);
  // Ni `outline-hidden` ni un contorno sin condicionar a `data-highlighted`.
  assert.deepEqual(lista.filter((c) => /(^|:)outline-(hidden|solid|\d)/.test(c) && !c.includes("data-highlighted:")), []);
});

// Las opciones escritas a mano (`role="option"`) no tienen `data-highlighted`: la activa es la de `aria-selected` y lleva el contorno sobre él (#273).
const CONTORNO_ACTIVA = ["outline-2", "outline-solid", "-outline-offset-2"].map((c) => `forced-colors:aria-selected:${c}`);
const sinContornoDeActiva = (fuente) => {
  const lista = fuente.replace(/\/\*[\s\S]*?\*\/|(?<![:\w])\/\/[^\n]*/g, "").split(/[\s"'`]+/);
  return /role="option"/.test(fuente) && !CONTORNO_ACTIVA.every((c) => lista.includes(c));
};

test("la guarda de la opción activa pide las tres clases, y no las da por puestas en un comentario", () => {
  const con = (clases) => `<button role="option" className="${clases}" />`;
  assert.ok(!sinContornoDeActiva(con(CONTORNO_ACTIVA.join(" "))));
  for (const falta of CONTORNO_ACTIVA) assert.ok(sinContornoDeActiva(con(CONTORNO_ACTIVA.filter((c) => c !== falta).join(" "))), falta);
  assert.ok(sinContornoDeActiva(`${con("x")} // ${CONTORNO_ACTIVA.join(" ")}`));
});

test("toda opción escrita a mano lleva el contorno forzado en la activa", () => {
  assert.ok(componentes.some(({ fuente }) => /role="option"/.test(fuente)), "no hay ninguna que mirar");
  assert.deepEqual(componentes.filter(({ fuente }) => sinContornoDeActiva(fuente)).map((c) => c.archivo), []);
});

// Como mucho una opción con contorno: el foco de teclado (`FOCO_INTERIOR`) y la activa tienen que ser la misma. La paleta vive en un portal
// que el render de servidor no pinta: se mira el fuente.
test("en la paleta, la opción enfocada pasa a ser la activa y el mouse no la cambia con el foco en la lista", () => {
  const fuente = readFileSync(join(RAIZ, "src/components/navegacion/paleta.tsx"), "utf8");
  assert.match(fuente, /onFocus=\{\(\) => setIdx\(i\)\}/);
  // Y pulsar una opción no le da el foco: solo llega a ella con el teclado.
  assert.match(fuente, /onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/);
  assert.match(fuente, /onMouseEnter=\{\(\) => \{\s*if \(!lista\.current\?\.contains\(document\.activeElement\)\) setIdx\(i\);\s*\}\}/);
});
