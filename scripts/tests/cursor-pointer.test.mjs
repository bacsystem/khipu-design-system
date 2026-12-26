// Todo lo que se pulsa lleva `cursor: pointer`, y deshabilitado `not-allowed`: el preflight de Tailwind 4 deja `cursor: default` en los botones, así que la base de estilos
// (src/styles/theme.css, capa base) lo repone una vez, y los ítems de listas (menú, select, combobox, autocomplete, selector de contexto) ya no fuerzan `cursor-default`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = fileURLToPath(new URL("../../", import.meta.url));
const leer = (ruta) => readFileSync(join(RAIZ, ruta), "utf8");

const CSS = leer("src/styles/theme.css");
const BASE = CSS.slice(CSS.indexOf("@layer base"));

/** Los selectores del grupo `:where( … )` que abre la regla con `cursor: <valor>` en la capa base. */
function selectoresCon(valor) {
  const regla = new RegExp(`:where\\(([^{}]*?)\\)(?::is\\([^{}]*?\\))?\\s*\\{\\s*cursor:\\s*${valor};`, "s");
  const m = BASE.match(regla);
  assert.ok(m, `la capa base no tiene una regla :where(...) con cursor: ${valor}`);
  return m[1].replace(/\s+/g, " ");
}

const PULSABLES = ['button', 'summary', 'select', 'a[href]', '[role="button"]', '[role="tab"]', '[role="menuitem"]', '[role="option"]', '[role="radio"]', '[role="checkbox"]', '[role="switch"]', '[role="combobox"]:not(input)'];
const DESHABILITABLES = PULSABLES.filter((s) => s !== "summary" && s !== "a[href]");

test("la capa base pone cursor: pointer en todo lo que se pulsa", () => {
  const dentro = selectoresCon("pointer");
  for (const s of PULSABLES) assert.ok(dentro.includes(s), `falta ${s} en la regla de cursor: pointer`);
});

test("deshabilitado (:disabled, aria-disabled o data-disabled) es not-allowed, para los mismos controles", () => {
  const dentro = selectoresCon("not-allowed");
  for (const s of DESHABILITABLES) assert.ok(dentro.includes(s), `falta ${s} en la regla de cursor: not-allowed`);
  assert.match(BASE, /:is\(:disabled, \[aria-disabled="true"\], \[data-disabled\]\)\s*\{\s*cursor: not-allowed;/);
});

test("la regla no sube la especificidad: todo selector de cursor va en :where(), para que una clase de componente le gane", () => {
  const sinComentarios = BASE.replace(/\/\*[\s\S]*?\*\//g, "");
  const reglas = [...sinComentarios.matchAll(/([^{}]*)\{\s*cursor:\s*(?:pointer|not-allowed);/g)];
  assert.equal(reglas.length, 2, "se esperaban dos reglas: pointer y not-allowed");
  for (const [, selector] of reglas) assert.ok(selector.trim().startsWith(":where("), `un selector de cursor fuera de :where(): ${selector.trim().slice(0, 40)}`);
});

test("los ítems de menú, select, combobox, autocomplete y selector de contexto no fuerzan cursor-default", () => {
  for (const archivo of ["src/components/ui/menu.tsx", "src/components/formularios/combobox.tsx", "src/components/formularios/autocomplete.tsx", "src/components/nav/selector-contexto.tsx"]) {
    assert.doesNotMatch(leer(archivo), /cursor-default/, `${archivo} sigue forzando cursor-default`);
    assert.match(leer(archivo), /cursor-pointer data-disabled:cursor-not-allowed/, `${archivo}: el ítem no es pointer`);
  }
  // En el select solo las flechas de desplazamiento (no pulsables) conservan cursor-default; el ítem no.
  const select = leer("src/components/ui/select.tsx");
  const item = select.slice(select.indexOf('data-slot="select-item"'), select.indexOf("{...props}", select.indexOf('data-slot="select-item"')));
  assert.doesNotMatch(item, /cursor-default/);
  assert.match(item, /cursor-pointer data-disabled:cursor-not-allowed/);
});

test("el <input role=combobox> (Combobox, Autocomplete) conserva el cursor de texto: el combobox pulsable excluye a los input, y CAMPO lleva cursor-text", () => {
  for (const valor of ["pointer", "not-allowed"]) assert.match(selectoresCon(valor), /\[role="combobox"\]:not\(input\)/, `cursor: ${valor} toca los input role=combobox`);
  assert.match(leer("src/lib/estilos.ts").match(/export const CAMPO_BASE =\s*["`]([^"`]*)["`]/)?.[1] ?? "", /(^| )cursor-text( |$)/, "CAMPO no lleva cursor-text");
});

test("un deshabilitado no lleva pointer-events-none (Button, recetas de acción, ítems de Menu y Select): sin eso `not-allowed` nunca se vería ni el navegador mostraría el title con el motivo", () => {
  const estilos = leer("src/lib/estilos.ts");
  assert.match(estilos, /const DESHABILITADO = "disabled:cursor-not-allowed disabled:opacity-60";/);
  assert.doesNotMatch(estilos.replace(/\/\/[^\n]*/g, ""), /disabled:pointer-events-none/, "una receta de estilos.ts sigue con disabled:pointer-events-none");
  for (const archivo of ["src/components/ui/button.tsx", "src/components/ui/menu.tsx", "src/components/ui/select.tsx"]) {
    assert.doesNotMatch(leer(archivo).replace(/aria-disabled:pointer-events-none/g, ""), /(^|[\s"`])(data-)?disabled:pointer-events-none/, `${archivo} sigue con disabled:pointer-events-none`);
  }
  // Un enlace con aria-disabled (no tiene :disabled) sí lo lleva.
  assert.match(leer("src/components/ui/button.tsx"), /aria-disabled:pointer-events-none/);
});

test("el comentario de especificidad dice la verdad: pointer en :where() (0), not-allowed suma la de su :is()", () => {
  assert.match(BASE, /not-allowed. suma la de su `:is\(\.\.\.\)` \(0,1,0\)/);
  assert.doesNotMatch(BASE, /siempre le gana. Deshabilitado/);
});

// Sin pointer-events-none un deshabilitado recibe el :hover del mouse: su fondo no debe cambiar. Un enlace con buttonVariants no tiene :enabled, así que se usa not-disabled:.
const HOVER_SUELTO = /(^|[\s"`])(dark:)?hover:/;

test("el hover de las recetas de botón y de buttonVariants solo vale con el control habilitado (not-disabled:hover:)", () => {
  const sueltos = leer("src/lib/estilos.ts")
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("//") && (l.includes("DESHABILITADO") || l.includes("disabled:cursor-not-allowed")) && !l.includes("const DESHABILITADO ="))
    .filter((l) => HOVER_SUELTO.test(l));
  assert.deepEqual(sueltos.map((l) => l.slice(0, 60)), [], "recetas con un hover: que también aplica a un deshabilitado");
  assert.doesNotMatch(leer("src/components/ui/button.tsx"), HOVER_SUELTO, "buttonVariants tiene un hover: que también aplica a un deshabilitado");
  assert.match(leer("src/components/ui/button.tsx"), /not-disabled:hover:bg-primary\/90/);
});
