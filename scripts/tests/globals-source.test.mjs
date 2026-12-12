import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

// Tailwind v4 scans the whole repo for class candidates. A Tailwind-like string anywhere it scans (a regex, a comment,
// a test fixture such as `[&_[stroke=\'#ccc\']]:stroke-border` in scripts/tests/verificar-consumidor.test.mjs) can
// generate a rule that does not parse, and then `next dev` answers 500 on every route (#97). `next build` does not
// catch it, so this test does what `next dev` does: compile globals.css with the repo as source, then parse the result.
//
// @tailwindcss/node, @tailwindcss/oxide and lightningcss are resolved through @tailwindcss/postcss (a declared
// devDependency that depends on all three), so the test uses the exact versions the app compiles with.
const raiz = fileURLToPath(new URL("../../", import.meta.url));
const desdePostcss = createRequire(createRequire(import.meta.url).resolve("@tailwindcss/postcss"));
const { compile } = desdePostcss("@tailwindcss/node");
const { Scanner } = desdePostcss("@tailwindcss/oxide");
const { transform } = createRequire(desdePostcss.resolve("@tailwindcss/node"))("lightningcss");

test("el CSS que Tailwind genera para la app de ejemplo se puede parsear", async () => {
  const archivo = `${raiz}src/app/globals.css`;
  const compilador = await compile(readFileSync(archivo, "utf8"), { base: dirname(archivo), onDependency() {} });
  const raices =
    compilador.root === "none"
      ? []
      : [compilador.root === null ? { base: raiz, pattern: "**/*", negated: false } : { ...compilador.root, negated: false }];
  const css = compilador.build(new Scanner({ sources: [...raices, ...compilador.sources] }).scan());

  try {
    transform({ filename: "globals.css", code: Buffer.from(css) });
  } catch (error) {
    const linea = css.split("\n")[(error.loc?.line ?? 1) - 1]?.trim();
    assert.fail(`${error.message} en la línea ${error.loc?.line}: ${linea}`);
  }
});

test("globals.css excluye scripts/ (fixture con un candidato inválido) y cli/ (cadenas con forma de clase, por prevención)", () => {
  const css = readFileSync(`${raiz}src/app/globals.css`, "utf8");
  for (const carpeta of ["cli", "scripts"]) {
    assert.match(css, new RegExp(`@source\\s+not\\s+["']\\.\\./\\.\\./${carpeta}["']\\s*;`), carpeta);
  }
});
