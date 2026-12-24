import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CURVA_SALIDA, DURACION, RESORTE, RESORTE_SUAVE, textoContador } from "../../src/lib/movimiento.ts";

// Sin rebote: razón de amortiguamiento ζ = c / (2·√(k·m)) ≥ 1 (docs/design-system.md «Movimiento»).
const amortiguamiento = (r) => r.damping / (2 * Math.sqrt(r.stiffness * r.mass));

test("los resortes no rebotan", () => {
  assert.ok(amortiguamiento(RESORTE) >= 1, `RESORTE ζ=${amortiguamiento(RESORTE)}`);
  assert.ok(amortiguamiento(RESORTE_SUAVE) >= 1, `RESORTE_SUAVE ζ=${amortiguamiento(RESORTE_SUAVE)}`);
});

// Lee los valores del CSS: si alguien cambia uno de los dos lados, la prueba lo detecta.
const css = ["tokens.css", "theme.css"].map((f) => readFileSync(new URL(`../../src/styles/${f}`, import.meta.url), "utf8")).join("\n");
// La primera aparición: el diseño base (:root / @theme).
const valor = (nombre) => css.match(new RegExp(`${nombre}:\\s*([^;]+);`))?.[1].trim();

test("curva y duraciones coinciden con src/styles", () => {
  assert.equal(valor("--ease-salida"), `cubic-bezier(${CURVA_SALIDA.join(", ")})`);
  assert.equal(valor("--duracion-rapida"), `${DURACION.rapida * 1000}ms`);
  assert.equal(valor("--duracion-media"), `${DURACION.media * 1000}ms`);
  assert.equal(valor("--duracion-lenta"), `${DURACION.lenta * 1000}ms`);
});

test("textoContador formatea como formato.ts (en-US)", () => {
  assert.equal(textoContador(128430, { prefijo: "S/ " }), "S/ 128,430");
  assert.equal(textoContador(1236.4), "1,236");
  assert.equal(textoContador(98.456, { decimales: 1, sufijo: "%" }), "98.5%");
});

test("textoContador no muestra «-0»: lo que redondea a cero va sin signo (#227)", () => {
  for (const valor of [-0, -0.3, -0.49]) assert.equal(textoContador(valor), "0", String(valor));
  assert.equal(textoContador(-0.04, { decimales: 1, prefijo: "S/ " }), "S/ 0.0");
});

test("textoContador mantiene el signo de los negativos que no redondean a cero", () => {
  assert.equal(textoContador(-1), "-1");
  assert.equal(textoContador(-0.6), "-1");
  assert.equal(textoContador(-0.06, { decimales: 1 }), "-0.1");
  assert.equal(textoContador(-1200, { prefijo: "S/ " }), "S/ -1,200");
});

test("textoContador quita el signo también con decimales y con varios ceros", () => {
  assert.equal(textoContador(-0.004, { decimales: 2 }), "0.00");
  assert.equal(textoContador(-0.0004, { decimales: 3, sufijo: "%" }), "0.000%");
  assert.equal(textoContador(-0.005, { decimales: 2 }), "-0.01");
  assert.equal(textoContador(-1000), "-1,000");
});

// `signDisplay: "negative"` lanza RangeError en Node 18, que admite el peer `next ^15.5`: solo las opciones que existen en él.
test("textoContador solo pide a toLocaleString opciones que Node 18 entiende", (t) => {
  const original = Number.prototype.toLocaleString;
  t.mock.method(Number.prototype, "toLocaleString", function (locale, opciones) {
    assert.deepEqual(Object.keys(opciones).sort(), ["maximumFractionDigits", "minimumFractionDigits"]);
    return original.call(this, locale, opciones);
  });
  assert.equal(textoContador(-0.3), "0");
});
