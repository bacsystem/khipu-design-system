import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { combinaciones, contraste, PARES_NO_TEXTO, resolverColor } from "../verificar-contraste.mjs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #260: el foco de teclado (`FOCO`, `FOCO_INTERIOR`, `FOCO_CONTORNO` y sus copias) tiene que llegar a 3:1 contra cualquier superficie
// sobre la que pueda caer, en las 20 combinaciones de paleta y tono. Con `ring-ring/50` daba 2.71:1 sobre `--background` en claro.
const RAIZ = fileURLToPath(new URL("../..", import.meta.url));
const css = readFileSync(join(RAIZ, "src/styles/tokens.css"), "utf8");
const SUPERFICIES = ["--background", "--card", "--popover", "--secondary", "--accent", "--sidebar"];
const BLANCO = { r: 255, g: 255, b: 255, a: 1 };
const sobre = (c, f) => ({ r: c.r * c.a + f.r * (1 - c.a), g: c.g * c.a + f.g * (1 - c.a), b: c.b * c.a + f.b * (1 - c.a), a: 1 });
const hex = (c) => `#${[c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/** Contraste mínimo de `--ring` con la opacidad `alfa` (0–1) sobre las superficies, en todas las combinaciones. */
export function minimoFoco(alfa) {
  let minimo = Infinity;
  for (const combo of combinaciones(css)) {
    const fondo = sobre(resolverColor("--background", combo.vars), BLANCO);
    const anillo = resolverColor("--ring", combo.vars);
    for (const s of SUPERFICIES) {
      const superficie = sobre(resolverColor(s, combo.vars), fondo);
      minimo = Math.min(minimo, contraste(hex(sobre({ ...anillo, a: anillo.a * alfa }, superficie)), hex(superficie)));
    }
  }
  return minimo;
}

function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const ruta = join(dir, n);
    return statSync(ruta).isDirectory() ? archivos(ruta) : /\.(tsx?|mjs)$/.test(n) ? [ruta] : [];
  });
}

/** Cada color de foco de `--ring` que aparece en `src/` (`ring-ring`, `outline-ring`, con o sin opacidad), con su archivo. */
function focosDeRing() {
  const usos = [];
  for (const archivo of archivos(join(RAIZ, "src"))) {
    for (const m of readFileSync(archivo, "utf8").matchAll(/(?:focus-visible|has-\[[^\]\s]*focus-visible\]):(?:[\w-]+:)*(?:ring|outline)-ring(?:\/(\d+))?(?![\w-])/g)) {
      usos.push({ archivo: archivo.slice(RAIZ.length), clase: m[0], alfa: m[1] === undefined ? 1 : Number(m[1]) / 100 });
    }
  }
  return usos;
}

test("con la opacidad de antes (`/50`) el foco no llegaba a 3:1: la medición detecta el fallo", () => {
  assert.ok(minimoFoco(0.5) < 3, `con /50 da ${minimoFoco(0.5).toFixed(2)}:1`);
});

test("todo foco de `--ring` en src/ llega a 3:1 contra el fondo, la tarjeta, el popover, secondary, accent y el sidebar", () => {
  const usos = focosDeRing();
  assert.ok(usos.length >= 20, `se esperaban al menos 20 focos de --ring, hay ${usos.length}`);
  const malos = usos.filter((u) => minimoFoco(u.alfa) < 3).map((u) => `${u.archivo}: ${u.clase} (${minimoFoco(u.alfa).toFixed(2)}:1)`);
  assert.deepEqual(malos, []);
});

test("las recetas de foco son contornos de `--ring` entero, con o sin separación", async () => {
  const fuente = readFileSync(join(RAIZ, "src/lib/estilos.ts"), "utf8");
  const receta = (n) => fuente.match(new RegExp(`export const ${n} =\\s*"([^"]*)"`))?.[1];
  assert.equal(receta("FOCO"), "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring");
  assert.equal(receta("FOCO_INTERIOR"), "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring");
  for (const n of ["SEGMENTO_BASE", "PESTANA_LINEA_BASE"]) {
    const clases = receta(n).split(" ");
    for (const c of receta("FOCO_INTERIOR").split(" ")) assert.ok(clases.includes(c), `${n} no lleva ${c}`);
  }
});

test("ningún foco vuelve a ser una sombra `ring-ring` (desaparece en modo de colores forzados)", () => {
  const sombras = focosDeRing().filter((u) => /(?:^|:)ring-ring/.test(u.clase.replace(/^focus-visible:/, "")));
  assert.deepEqual(sombras.map((u) => `${u.archivo}: ${u.clase}`), []);
});

test("no quedan modificadores de la sombra de foco que ya no hacen nada (`ring-offset-*`, `ring-inset`, `ring-destructive` sin `aria-invalid`)", () => {
  const muertos = [];
  for (const archivo of archivos(join(RAIZ, "src"))) {
    for (const m of readFileSync(archivo, "utf8").matchAll(/(?<![\w:-])(?:[\w\[\]=&_-]+:)*focus-visible:(?:ring-offset-[\w-]+|ring-inset|ring-destructive(?:\/\d+)?)(?![\w-])/g)) {
      if (!m[0].includes("aria-invalid:")) muertos.push(`${archivo.slice(RAIZ.length)}: ${m[0]}`);
    }
  }
  assert.deepEqual(muertos, []);
});

test("el botón de acción de `GrupoEntrada` lleva el foco hacia dentro: con la separación de `FOCO` montaría el contorno sobre el borde de la caja", async () => {
  const fuente = readFileSync(join(RAIZ, "src/components/formularios/grupo-entrada.tsx"), "utf8");
  const accion = fuente.match(/const ACCION =\s*"([^"]*)"/)?.[1] ?? "";
  assert.ok(accion.split(" ").includes("[&_[data-slot=button]]:focus-visible:-outline-offset-2"), accion);
});

// #270: la barra de selección invierte el tema, así que su foco es `--background` sobre `bg-foreground`.
test("FOCO_INVERTIDO es el contorno hacia dentro en `--background`, lo usan las acciones de la barra y su par se mide en check:contraste", () => {
  const fuente = readFileSync(join(RAIZ, "src/lib/estilos.ts"), "utf8");
  assert.equal(fuente.match(/export const FOCO_INVERTIDO =\s*"([^"]*)"/)?.[1], "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-background");
  for (const n of ["ACCION_MASIVA", "ACCION_MASIVA_PELIGRO"]) assert.match(fuente.match(new RegExp(`export const ${n} =\\s*\`([^\`]*)\``))[1], /\$\{FOCO_INVERTIDO\}/, n);
  assert.match(readFileSync(join(RAIZ, "src/components/datos/tabla-datos.tsx"), "utf8"), /hover:text-background", FOCO_INVERTIDO\)/);
  assert.ok(PARES_NO_TEXTO.some(([a, b]) => a === "--background" && b === "--foreground"));
});

// Pendiente de la parte de `formularios/` de #270 (otro PR). Al entrar, este caso falla y hay que vaciar la lista.
const SOMBRAS_PENDIENTES = ["src/components/formularios/calendario.tsx"];

// Un `ring-<color>` en el foco, salvo los halos de campo (`/55`, `/25` y `/15`), que acompañan al cambio de borde de `FOCO_CAMPO` y `ERROR_CAMPO`.
// Entre `focus*:` y `ring-` puede haber variantes, también arbitrarias con `:` o corchetes anidados (`has-[input:invalid]:`).
const VARIANTE = String.raw`(?:[^\s"'\x60:\[\]]|\[(?:[^\[\]\s"\x60]|\[[^\[\]\s"\x60]*\])*\])+:`;
const SOMBRA_DE_FOCO = new RegExp(String.raw`focus(?:-visible|-within)?:(?:${VARIANTE})*ring-(?!inset|offset)(?:[a-z][\w-]*|\[[^\]]*\]|\([^)]*\))(?![\w-])(?!\/(?:55|25|15)(?!\d))`);

test("el guardián ve el color del anillo tras cualquier cadena de variantes y solo exime los halos", () => {
  for (const clase of [
    "focus-visible:dark:ring-primary",
    "focus-visible:aria-[invalid=true]:ring-destructive",
    "focus-visible:has-[input:invalid]:ring-destructive",
    "focus-visible:data-[state=open]:ring-primary",
    "focus-within:has-[[data-grupo-control][aria-invalid=true]]:ring-destructive",
  ]) {
    assert.match(clase, SOMBRA_DE_FOCO);
    assert.doesNotMatch(`${clase}/15`, SOMBRA_DE_FOCO);
  }
});

test("ningún foco es una sombra `ring-<color>` (desaparece en modo de colores forzados)", () => {
  const conSombra = archivos(join(RAIZ, "src"))
    .filter((a) => SOMBRA_DE_FOCO.test(readFileSync(a, "utf8")))
    .map((a) => a.slice(RAIZ.length));
  assert.deepEqual(conSombra, SOMBRAS_PENDIENTES);
});

test("el contorno base de theme.css va sin opacidad: lo pinta todo control sin receta de foco", () => {
  const tema = readFileSync(join(RAIZ, "src/styles/theme.css"), "utf8");
  assert.match(tema, /@apply border-border outline-ring;/);
  assert.doesNotMatch(tema, /outline-ring\//);
});

test("`CONTROL_FILTRO` y el botón de ordenar de `TablaDatos` llevan FOCO", async () => {
  const { CONTROL_FILTRO, FOCO } = await cargarTsx("lib/estilos");
  for (const c of FOCO.split(" ")) assert.ok(CONTROL_FILTRO.split(" ").includes(c), c);
  assert.match(readFileSync(join(RAIZ, "src/components/datos/tabla-datos.tsx"), "utf8"), /rounded-sm hover:text-foreground", FOCO, orden/);
});

// #270: restos en `ui/`.
test("el viewport de `ScrollArea` lleva FOCO_INTERIOR: la raíz recorta y es una parada de Tab", async () => {
  const { FOCO_INTERIOR } = await cargarTsx("lib/estilos");
  const { ScrollArea } = await cargarTsx("components/ui/scroll-area");
  const html = renderToStaticMarkup(createElement(ScrollArea, { alto: "10px" }, "x"));
  const clasesViewport = [...html.matchAll(/class="([^"]*)"/g)].map((m) => m[1].split(" ")).find((c) => c.includes("overscroll-contain"));
  for (const c of [...FOCO_INTERIOR.split(" "), "rounded-[inherit]"]) assert.ok(clasesViewport.includes(c), c);
});

test("los ítems de `Menu` tienen contorno en colores forzados, donde el fondo de `data-highlighted` se anula", () => {
  const fuente = readFileSync(join(RAIZ, "src/components/ui/menu.tsx"), "utf8");
  const item = fuente.match(/const ITEM =\s*"([^"]*)"/)[1].split(" ");
  for (const c of ["outline-2", "outline-solid", "-outline-offset-2"]) assert.ok(item.includes(`forced-colors:data-highlighted:${c}`), c);
});
