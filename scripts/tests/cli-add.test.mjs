import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { porNombre } from "../../cli/resolver.mjs";

const CLI = fileURLToPath(new URL("../../cli/khipu.mjs", import.meta.url));

function correr(t, ...args) {
  const cwd = mkdtempSync(join(tmpdir(), "khipu-add-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8" });
  return { ...r, hay: (archivo) => existsSync(join(cwd, archivo)) };
}

const item = (name, ...registryDependencies) => ({ name, registryDependencies });

test("porNombre: con nombre repetido elige el item que ya trae a todos los demás, también de forma indirecta", () => {
  const items = { "lib/x": item("x"), "a/medio": item("medio", "lib/x"), "c/x": item("x", "a/medio") };
  assert.deepEqual(porNombre(items, "x"), { clave: "c/x" });
});

test("porNombre: si ninguno trae a todos los demás es ambiguo", () => {
  // `b/x` trae a `lib/x`, pero no a `c/x`: copiarlo dejaría fuera uno de los tres.
  const items = { "lib/x": item("x"), "b/x": item("x", "lib/x"), "c/x": item("x") };
  assert.deepEqual(porNombre(items, "x"), { ambiguas: ["b/x", "c/x", "lib/x"] });
  assert.deepEqual(porNombre(items, "lib/x"), { clave: "lib/x" });
  assert.deepEqual(porNombre(items, "nada"), { clave: undefined });
});

for (const [nombre, componente, lib] of [
  ["calendario", "src/components/formularios/calendario.tsx", "src/lib/calendario.ts"],
  ["grupo-casillas", "src/components/formularios/grupo-casillas.tsx", "src/lib/grupo-casillas.ts"],
  ["rail", "src/components/nav/rail.tsx", "src/lib/rail.ts"],
]) {
  test(`CLI: add ${nombre} copia el componente y su lógica de lib/`, (t) => {
    const r = correr(t, "add", nombre);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.hay(componente), componente);
    assert.ok(r.hay(lib), lib);
  });
}

test("CLI: add movimiento es ambiguo: falla, nombra las dos claves y no copia nada", (t) => {
  const r = correr(t, "add", "button", "movimiento");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /components\/movimiento y lib\/movimiento/);
  assert.ok(!r.hay("src"), "no debía copiar nada");
});

test("CLI: add lib/movimiento y add components/movimiento copian el que se pide", (t) => {
  const lib = correr(t, "add", "lib/movimiento");
  assert.equal(lib.status, 0, lib.stderr);
  assert.ok(lib.hay("src/lib/movimiento.ts"));
  assert.ok(!lib.hay("src/components/movimiento.tsx"));
  const componente = correr(t, "add", "components/movimiento");
  assert.equal(componente.status, 0, componente.stderr);
  assert.ok(componente.hay("src/components/movimiento.tsx"));
});

test("CLI: list muestra la clave completa de los nombres repetidos, y solo de ellos", () => {
  const salida = execFileSync(process.execPath, [CLI, "list"], { encoding: "utf8" });
  for (const clave of ["components/movimiento", "lib/movimiento", "lib/calendario", "components/formularios/calendario"]) {
    assert.match(salida, new RegExp(`^  ${clave}$`, "m"));
  }
  assert.match(salida, /^ {2}button$/m);
});

test("CLI: add con el nombre de una propiedad heredada de Object dice que no existe", (t) => {
  const r = correr(t, "add", "constructor");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^No se encontró: constructor\./);
});
