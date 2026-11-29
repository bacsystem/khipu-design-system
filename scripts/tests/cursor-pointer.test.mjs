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

const PULSABLES = ['button', 'summary', 'select', 'a[href]', '[role="button"]', '[role="tab"]', '[role="menuitem"]', '[role="option"]', '[role="radio"]', '[role="checkbox"]', '[role="switch"]', '[role="combobox"]'];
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
