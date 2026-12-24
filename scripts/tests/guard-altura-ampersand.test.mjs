import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { analizarTexto } from "../../cli/verificar.mjs";
import { revisarRecetas } from "../verificar-alturas.mjs";

const fixture = readFileSync(new URL("./fixtures/altura-ampersand.tsx", import.meta.url), "utf8");
const lineas = fixture.split("\n");
const marcada = (hallazgo) => lineas[hallazgo.linea - 1].match(/^export const (\w+)/)[1];

test("check:alturas marca [&]:h-<fijo> sobre una receta de control", () => {
  assert.deepEqual(revisarRecetas(fixture).map(marcada), ["fija", "fijaConVariante", "exenta"]);
});

test("khipu-ds verificar marca [&]:h-<fijo> en recetas y componentes, y respeta h-auto, iconos, áreas de texto y la exención", () => {
  const hallazgos = analizarTexto(fixture, { grupos: ["alturas"] });
  assert.deepEqual(
    hallazgos.map((h) => `${marcada(h)} ${h.coincidencia}${h.exenta ? " (exenta)" : ""}`),
    ["fija h-40", "fijaConVariante size-14", "enComponente h-10", "exenta h-40 (exenta)"],
  );
});

test("las variantes [&…] que apuntan al propio control cuentan; las que bajan a otro elemento no (#262)", () => {
  const texto = readFileSync(new URL("./fixtures/altura-variantes.tsx", import.meta.url), "utf8");
  const porLinea = texto.split("\n");
  const nombre = (h) => porLinea[h.linea - 1].match(/^export const (\w+)/)[1];
  const enRecetas = ["conPseudoclase", "conClase", "doble", "conAtributo", "conParentesis", "enLista", "enListaConEspacio", "trasVarianteSuelta"];
  assert.deepEqual(revisarRecetas(texto).map(nombre), enRecetas);
  assert.deepEqual(analizarTexto(texto, { grupos: ["alturas"] }).map(nombre), [...enRecetas, "enComponente"]);
});
