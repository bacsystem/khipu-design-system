// #82 y #104: EntradaMonto no adivina ni redondea ni borra el signo en silencio. La regla vive en `analizarDecimal` (lib/decimal), que se prueba por valor, una fila por caso de las tablas de los issues;
// el componente se prueba por render (props, contexto de Campo, ids) y por la fuente (el `onChange` la llama con los argumentos correctos y comunica `null`): el DS no tiene jsdom (#69).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analizarDecimal } from "../../src/lib/decimal.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");
const { Campo } = await cargarTsx("components/formularios/campo");
const monto = readFileSync(fileURLToPath(new URL("../../src/components/formularios/entrada-monto.tsx", import.meta.url)), "utf8");

const AMB = { valor: null, invalido: "ambiguo" };
const DEC = { valor: null, invalido: "decimales" };
const NEG = { valor: null, invalido: "negativo" };
const dos = (t, o = {}) => analizarDecimal(t, { decimales: 2, comaEsMiles: true, ...o });

test("#82 ambiguo: «1,234» y «2,500» con menos de 3 decimales, «7,899» con 10 en un monto, y «1.234» en un campo entero", () => {
  assert.deepEqual(dos("1,234"), AMB);
  assert.deepEqual(dos("2,500"), AMB);
  assert.deepEqual(dos("7,899", { decimales: 10 }), AMB, "EntradaMonto pasa comaEsMiles: con 10 decimales tampoco se adivina");
  assert.deepEqual(dos("1,234", { decimales: 0 }), AMB);
  assert.deepEqual(dos("1.234", { decimales: 0 }), AMB);
  assert.deepEqual(analizarDecimal("1,234", { decimales: 1 }), AMB);
  assert.deepEqual(analizarDecimal("1,234", { decimales: 2 }), AMB, "también sin comaEsMiles");
});

test("#82 separador repetido sin agrupación válida: «1,5,5» y «1,23,4» son inválidos, no 155 ni 1234", () => {
  assert.deepEqual(dos("1,5,5"), AMB);
  assert.deepEqual(dos("1,23,4"), AMB);
  assert.deepEqual(dos("1.5.5"), AMB);
  assert.deepEqual(dos("1,234,56"), AMB);
  assert.deepEqual(dos("1,234,567,"), AMB);
  assert.deepEqual(dos("1,23,456.5"), AMB, "mezcla con un grupo mal formado");
  assert.deepEqual(dos("1.234,5,6"), AMB, "dos decimales");
});

test("#82 más decimales de los permitidos: «1.234» con 2 es inválido (antes 1.23) y no se redondea", () => {
  assert.deepEqual(dos("1.234"), DEC);
  assert.deepEqual(dos("1.250"), DEC);
  assert.deepEqual(dos("12,3456"), DEC);
  assert.deepEqual(dos("12,345"), AMB, "una coma con 3 dígitos es ambigua, no «decimales de más»");
  assert.deepEqual(dos("0,125"), DEC, "con 2 decimales");
  assert.deepEqual(dos("1,5", { decimales: 0 }), DEC);
  assert.deepEqual(dos("1.5", { decimales: 0 }), DEC);
  assert.deepEqual(dos("100.12345678901", { decimales: 10 }), DEC);
});

test("#82 los casos no ambiguos no cambian", () => {
  assert.equal(dos("12,5").valor, 12.5);
  assert.equal(dos("12.5").valor, 12.5);
  assert.equal(dos("1,5").valor, 1.5);
  assert.equal(dos("0,125", { decimales: 3 }).valor, 0.125);
  assert.equal(dos("0,125", { decimales: 10 }).valor, 0.125);
  assert.equal(dos("1.234,56").valor, 1234.56);
  assert.equal(dos("1,234.56").valor, 1234.56);
  assert.equal(dos("1,234,567").valor, 1234567);
  assert.equal(dos("1.234.567").valor, 1234567);
  assert.equal(dos("1.234.567,5").valor, 1234567.5);
  assert.equal(dos("1180,50").valor, 1180.5);
  assert.equal(dos("1234").valor, 1234);
  assert.equal(dos("12,").valor, 12, "el decimal recién tecleado no avisa");
  assert.equal(dos(",5").valor, 0.5);
  assert.equal(dos("1,5", { decimales: 10 }).valor, 1.5);
  assert.equal(dos("262144.03", { decimales: 10 }).valor, 262144.03);
  assert.equal(dos("1.234", { decimales: 3 }).valor, 1.234, "con 3 decimales el punto es decimal");
  assert.equal(dos("1.234", { decimales: 10 }).valor, 1.234);
  for (const t of ["12,5", "1.234,56", "1,234,567"]) assert.equal(dos(t).invalido, undefined, t);
});

test("#104 negativo sin permitirNegativo: «-50», «-0» y «-» son inválidos (antes 50, 0 y vacío)", () => {
  assert.deepEqual(dos("-50"), NEG);
  assert.deepEqual(dos("-0"), NEG);
  assert.deepEqual(dos("-"), NEG);
  assert.deepEqual(dos("-12,5"), NEG);
  assert.equal(dos("50").valor, 50);
  assert.deepEqual(dos(""), { valor: null });
});

test("#104 con permitirNegativo: «-50» vale -50, «-0» vale 0 (no -0), «-» es solo null mientras se teclea", () => {
  const p = (t, o = {}) => dos(t, { permitirNegativo: true, ...o });
  assert.deepEqual(p("-50"), { valor: -50 });
  assert.equal(Object.is(p("-0").valor, 0), true);
  assert.deepEqual(p("-"), { valor: null });
  assert.deepEqual(p("50"), { valor: 50 });
  assert.deepEqual(p(""), { valor: null });
  assert.equal(p("-1.234,5").valor, -1234.5);
  assert.deepEqual(p("-1,234"), AMB, "el signo no quita la ambigüedad");
  assert.deepEqual(p("-1.234"), DEC);
});

const MONTO = { id: "m", valor: null, onCambio() {} };
const render = (props = {}, campo) => renderToStaticMarkup(campo ? h(Campo, { id: "m", etiqueta: "Precio", ...campo }, h(EntradaMonto, { ...MONTO, ...props })) : h(EntradaMonto, { ...MONTO, ...props }));
const attr = (html, nombre) => html.match(new RegExp(`<input[^>]*\\s${nombre}="([^"]*)"`))?.[1];

test("EntradaMonto: invalido y describidoPor por props, y los lee del Campo (#103)", () => {
  assert.equal(attr(render({ invalido: true, describidoPor: "nota" }), "aria-invalid"), "true");
  assert.equal(attr(render({ invalido: true, describidoPor: "nota" }), "aria-describedby"), "nota");
  assert.match(render({ invalido: true }), /border-destructive/);
  assert.equal(attr(render(), "aria-invalid"), undefined);
  assert.equal(attr(render(), "aria-describedby"), undefined);
  assert.equal(attr(render({}, { error: "Mal" }), "aria-invalid"), "true");
  assert.equal(attr(render({}, { error: "Mal" }), "aria-describedby"), "m-error");
  assert.equal(attr(render({}, { ayuda: "Pista" }), "aria-describedby"), "m-ayuda");
  assert.equal(attr(render({}, { ayuda: "Pista" }), "aria-invalid"), undefined);
  assert.equal(attr(render({ describidoPor: "nota m-error" }, { error: "Mal" }), "aria-describedby"), "nota m-error");
  assert.equal(attr(render({ invalido: false }, { error: "Mal" }), "aria-invalid"), undefined, "el prop explícito gana");
});

test("EntradaMonto sin error no pinta aviso propio ni cambia lo de siempre (valor, selector h-7)", () => {
  const html = render({ valor: 1234.5, monedas: ["PEN", "USD"], onMoneda() {} });
  assert.doesNotMatch(html, /role="alert"/);
  assert.match(html, /value="1,234.50"/);
  assert.match(html, /h-7/);
});

test("el onChange rechaza con null, conserva el texto, pinta su aviso con id y lo suma a aria-describedby", () => {
  assert.match(monto, /analizarDecimal\(nuevo, \{ decimales: maximos, permitirNegativo, comaEsMiles: true \}\)/);
  assert.match(monto, /setRechazado\(motivo \? \{ texto: nuevo, motivo \} : null\)/);
  assert.match(monto, /onCambio\(n\)/);
  assert.match(monto, /const mostrado = rechazado \? rechazado\.texto/);
  assert.match(monto, /unirIds\(describidoPor, aviso \? idAviso : undefined\)/);
  assert.match(monto, /<p id=\{idAviso\} role="alert"/);
  assert.match(monto, /const marcado = a\.invalido \|\| rechazado !== null;/);
  assert.match(monto, /if \(rechazado && actual !== null\) setRechazado\(null\);/);
  assert.match(monto, /limpiarTextoDecimal\(e\.target\.value, true\)/, "el «-» llega al análisis en vez de borrarse");
});

test("los avisos tienen valor por defecto en español y se traducen con `textos` (#44)", () => {
  assert.match(monto, /\{ \.\.\.TEXTOS_ES, \.\.\.textos \}\[rechazado\.motivo\]/);
  for (const clave of ["ambiguo", "decimales", "negativo"]) assert.match(monto, new RegExp(`${clave}: "[^"]+"`));
  assert.match(monto, /textos\?: Partial<TextosEntradaMonto>/);
});
