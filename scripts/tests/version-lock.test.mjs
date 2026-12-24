// El PR de release sube `version` en package.json y en los dos sitios de package-lock.json. Ni npm ci ni el build notan
// que se quedó uno atrás (#201).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), "utf8"));

test("package-lock.json lleva la misma versión que package.json", () => {
  const { version } = leer("package.json");
  const lock = leer("package-lock.json");
  assert.equal(lock.version, version, "package-lock.json: version");
  assert.equal(lock.packages[""].version, version, 'package-lock.json: packages[""].version');
});
