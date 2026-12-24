import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { alturasFijas } from "../../cli/reglas.mjs";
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

test("data-*, aria-*, has-*, group-*, peer-* y [.foo_&] cuentan; lo que va a otro elemento no, tampoco con `!` (#265)", () => {
  const texto = readFileSync(new URL("./fixtures/altura-selectores.tsx", import.meta.url), "utf8");
  const porLinea = texto.split("\n");
  const nombre = (h) => porLinea[h.linea - 1].match(/^export const (\w+)/)[1];
  const enRecetas = [
    "data", "dataSinCorchetes", "dataConValor", "aria", "ariaSinCorchetes", "has", "grupo", "par",
    "soporta", "dentro", "hermanoAnterior", "consulta", "importante",
    "sinAmpersandClase", "sinAmpersandEstado", "sinAmpersandAtributo",
  ];
  assert.deepEqual(revisarRecetas(texto).map(nombre), enRecetas);
  assert.deepEqual(analizarTexto(texto, { grupos: ["alturas"] }).map(nombre), [...enRecetas, "enComponente"]);
});

// La baseline guarda la coincidencia: si cambia, la deuda ya anotada de un consumidor pasa a contar como nueva.
test("la coincidencia sigue siendo la de siempre: la clase con sus variantes simples", () => {
  const casos = {
    "md:hover:h-9": ["md:hover:h-9"],
    "2xl:h-9 max-md:size-9": ["h-9", "max-md:size-9"],
    "!h-9 md:!h-9 h-9!": ["h-9", "h-9", "h-9!"],
    "[&]:md:h-9 data-[x]:h-(--alto) after:h-0.5": ["md:h-9", "h-(--alto)", "after:h-0.5"],
    // Variantes que no son solo letras: la clave se queda con su cola simple, como la guardaban las versiones anteriores.
    "@md:h-9 @max-md:h-9 md:@lg:h-9": ["md:h-9", "max-md:h-9", "lg:h-9"],
    "group-hover/fila:size-8 group-hover/fila:md:size-8": ["fila:size-8", "fila:md:size-8"],
    // Tras una variante entre corchetes que no es `[&…]`, la primera simple no entraba en la clave.
    "data-[x]:md:h-9 data-[x]:md:hover:h-9 [.foo_&]:md:h-9": ["h-9", "hover:h-9", "h-9"],
    "[&:hover]:md:h-9 [&.a,_&.b]:md:h-9": ["md:h-9", "md:h-9"],
  };
  for (const [clases, esperado] of Object.entries(casos)) assert.deepEqual(alturasFijas(clases), esperado, clases);
  // Los argumentos de un `cn` son código: comillas, ternarios, arreglos y plantillas no esconden la clase.
  for (const codigo of [' abierto ? "h-9" : ""', ' ["h-9", x].join(" ")', ' [x,"h-9"]', " `${base} h-9`", ' { "h-9": abierto }']) {
    assert.deepEqual(alturasFijas(codigo), ["h-9"], codigo);
  }
  assert.deepEqual(alturasFijas(" `${base}md:h-9`"), ["md:h-9"]);
  assert.deepEqual(alturasFijas(" `${base}[&_svg]:size-4`"), []);
});

// Asíncrono y con pausas entre rondas: a un test síncrono el `timeout` no lo corta, y una mutación muy cuadrática colgaría la suite.
test("la regla de altura sigue siendo lineal con clases patológicas", { timeout: 30_000 }, async (t) => {
  const cpu = (f) => {
    const antes = process.cpuUsage();
    f();
    const { user, system } = process.cpuUsage(antes);
    return user + system;
  };
  // Un token enorme (muchas variantes, corchetes sin cerrar, un selector largo) y muchos tokens (todos hallados, o ninguno).
  const casos = [(n) => `${"[&_a]:".repeat(n)}h-9`, (n) => `${"[".repeat(n)}${":h-9".repeat(n)}`, (n) => `[${"&_".repeat(n)}&]:h-9`, (n) => `[.x]:${"md:".repeat(n)}h-9`, (n) => `${"a-".repeat(n)}1:h-9`, (n) => "h-9 ".repeat(n), (n) => "[&_a]:h-9 ".repeat(n)];
  // Se comparan dos mediciones del MISMO total de texto: 16 pasadas sobre un texto corto frente a una sobre uno 16 veces más largo. Lineal: cuestan lo
  // mismo (proporción ~1); cuadrático: el largo cuesta ~16 veces más. El umbral, 4, queda a 4x de cada lado, y como las dos
  // duran parecido y se miden intercaladas, la carga del runner les pega por igual (#294: con 4x de tamaño y umbral 8 el
  // margen era solo 2x y dio 8.2 en CI).
  for (const caso of casos) {
    const corto = caso(2000);
    const largo = caso(32000);
    const cortos = [];
    const largos = [];
    for (let ronda = 0; ronda < 7; ronda++) {
      cortos.push(cpu(() => { for (let i = 0; i < 16; i++) alturasFijas(corto); }));
      largos.push(cpu(() => alturasFijas(largo)));
      await new Promise(setImmediate);
      t.signal.throwIfAborted();
    }
    const proporcion = Math.min(...largos) / Math.min(...cortos);
    assert.ok(proporcion < 4, `un texto 16 veces más largo cuesta ${proporcion.toFixed(1)} veces más por carácter (${corto.slice(0, 12)}…)`);
  }
});
