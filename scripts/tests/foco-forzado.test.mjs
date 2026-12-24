import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { cargarTsx } from "./cargar-tsx.mjs";

// #273: en colores forzados el sistema anula el color del borde, el fondo y `box-shadow`; el foco de un campo y la opción resaltada
// tienen que ser además un contorno.
const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
const estilos = await cargarTsx("lib/estilos");
const clases = (texto) => texto.split(" ");
const forzado = (estado) => [`forced-colors:${estado}:outline-2`, `forced-colors:${estado}:outline-solid`];
const GRUPO = "has-[[data-grupo-control]:focus]";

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
      const marca = clases(valor).some((c) => c === `${estado}:border-acento-texto` || c === `${estado}:ring-acento/55`);
      if (marca && !forzado(necesario).every((c) => clases(valor).includes(c))) malas.push(`${nombre} (${estado})`);
    }
  }
  assert.deepEqual(malas, []);
});

// Pendientes de las partes de `formularios/` (#273, otro PR). Cada PR quita sus líneas: el caso falla si sobran o faltan.
const CAMPOS_PENDIENTES = [
  "src/components/formularios/combobox.tsx",
  "src/components/formularios/stepper-numerico.tsx",
];

test("todo componente que escriba a mano el foco de un campo lleva también su contorno forzado", () => {
  // `focus-within` se cubre con el foco del control de dentro (`has-[input:focus]`), para no doblar el contorno de los botones.
  const CUBRE = { focus: /^focus$/, "focus-visible": /^focus-visible$/, "focus-within": /^has-\[.*:focus\]$/ };
  const malos = componentes
    .filter(({ fuente }) => {
      const lista = fuente.split(/[\s"'`]+/);
      return Object.entries(CUBRE).some(
        ([estado, cubre]) =>
          lista.some((c) => c === `${estado}:border-acento-texto` || c === `${estado}:ring-acento/55`) &&
          !lista.some((c) => cubre.test(c.match(/^forced-colors:(.+):outline-solid$/)?.[1] ?? "")),
      );
    })
    .map((c) => c.archivo);
  assert.deepEqual(malos, CAMPOS_PENDIENTES);
});

test("`ui/Input` y los ítems de `Menu` usan las recetas", () => {
  const leer = (a) => readFileSync(join(RAIZ, a), "utf8");
  for (const c of clases(estilos.FOCO_FORZADO_VISIBLE)) assert.ok(leer("src/components/ui/input.tsx").includes(`${c} `) || leer("src/components/ui/input.tsx").includes(`${c}"`), `ui/input no lleva ${c}`);
  assert.match(leer("src/components/ui/menu.tsx"), /const ITEM =\s*`\$\{OPCION_FORZADA\} /);
});

// Pendientes de `formularios/` y `nav/` (#273, otros PRs).
const OPCIONES_PENDIENTES = [
  "src/components/formularios/autocomplete.tsx",
  "src/components/formularios/combobox.tsx",
  "src/components/formularios/entrada-hora.tsx",
  "src/components/nav/selector-contexto.tsx",
];

test("toda opción resaltada con fondo (`data-highlighted:bg-*`) lleva también el contorno forzado", () => {
  // `ui/select.tsx` no lo necesita: sus opciones llevan `outline-hidden`, que en colores forzados ya se pinta.
  const malos = componentes
    .filter(({ archivo, fuente }) => archivo !== "src/components/ui/select.tsx" && /data-highlighted:bg-/.test(fuente) && !/OPCION_FORZADA|forced-colors:data-highlighted:outline-solid/.test(fuente))
    .map((c) => c.archivo);
  assert.deepEqual(malos, OPCIONES_PENDIENTES);
});
