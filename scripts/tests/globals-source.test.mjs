import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Tailwind v4 scans the whole repo for class candidates. cli/ and scripts/ hold Tailwind-like strings in regexes,
// comments and test fixtures (e.g. `[&_[stroke=\'#ccc\']]:stroke-border` in verificar-consumidor.test.mjs), which
// produce CSS that fails to parse and turns `next dev` into a 500 (#97). The demo app must keep both folders out.
const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

for (const carpeta of ["cli", "scripts"]) {
  test(`globals.css excluye ${carpeta}/ del escaneo de Tailwind`, () => {
    assert.match(css, new RegExp(`@source\\s+not\\s+["']\\.\\./\\.\\./${carpeta}["']\\s*;`));
  });
}
