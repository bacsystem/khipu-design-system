// `check:tipografia` y `codemod-estilo`, sin argumentos, recorren las páginas de la demo (#321). Se ejecutan las copias de los
// scripts en un árbol temporal: así no se escribe nada en `src/`, que otras pruebas recorren a la vez.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PAGINAS = ["src/app/(docs)/componentes/x/page.tsx", "src/app/ejemplos/x/page.tsx"];

function arbol(t) {
  // Con la ruta real: en macOS el temporal es un enlace y el codemod no se reconocería como el script ejecutado.
  const raiz = realpathSync(mkdtempSync(join(tmpdir(), "khipu-rutas-")));
  t.after(() => rmSync(raiz, { recursive: true, force: true }));
  for (const carpeta of ["scripts", "cli", "src/components", "src/lib"]) mkdirSync(join(raiz, carpeta), { recursive: true });
  for (const script of ["scripts/verificar-tipografia.mjs", "scripts/codemod-estilo.mjs", "cli/reglas.mjs"]) copyFileSync(join(RAIZ, script), join(raiz, script));
  for (const pagina of PAGINAS) {
    mkdirSync(join(raiz, dirname(pagina)), { recursive: true });
    writeFileSync(join(raiz, pagina), 'export default () => <p className="text-[13px]">x</p>;\n');
  }
  return raiz;
}

const correr = (raiz, script) => spawnSync(process.execPath, [join(raiz, script)], { encoding: "utf8" });

test("check:tipografia sin argumentos falla por una clase prohibida en cualquiera de las páginas de la demo", (t) => {
  const { status, stderr } = correr(arbol(t), "scripts/verificar-tipografia.mjs");
  assert.equal(status, 1, stderr);
  for (const pagina of PAGINAS) assert.ok(stderr.includes(pagina), pagina);
});

test("codemod-estilo sin argumentos corrige las páginas de la demo", (t) => {
  const raiz = arbol(t);
  const { status, stderr } = correr(raiz, "scripts/codemod-estilo.mjs");
  assert.equal(status, 0, stderr);
  for (const pagina of PAGINAS) assert.match(readFileSync(join(raiz, pagina), "utf8"), /className="text-control"/, pagina);
});
