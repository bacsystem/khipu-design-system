// Guarda del contrato de peers: la lista completa y sus rangos mínimos. Un peer que desaparece o pasa a `dependencies` no
// rompe ni el build ni `verify:paquete`, pero el consumidor puede acabar con una segunda copia (base-ui y next-themes pierden
// sus contextos) o sin aviso de que le falta. Cambiar el contrato es una decisión: se cambia aquí a la vez que en package.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));

const PEERS = {
  "@base-ui/react": "^1.8.0",
  next: "^15.5.0 || ^16.0.0",
  "next-themes": "^0.4.6",
  react: "^19.1.0",
  "react-dom": "^19.1.0",
  tailwindcss: "^4",
};

test("peerDependencies es exactamente la lista acordada, con sus rangos", () => {
  assert.deepEqual(pkg.peerDependencies, PEERS);
});

test("ningún peer se instala además como dependencia del paquete", () => {
  for (const campo of ["dependencies", "optionalDependencies", "bundleDependencies", "bundledDependencies"]) {
    const nombres = Array.isArray(pkg[campo]) ? pkg[campo] : Object.keys(pkg[campo] ?? {});
    assert.deepEqual(nombres.filter((n) => n in PEERS), [], `un peer está en ${campo}`);
  }
});

test("ningún peer es opcional", () => {
  assert.equal(pkg.peerDependenciesMeta, undefined);
});
