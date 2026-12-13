// `EntradaMonto` y `StepperNumerico` con decimales (precio unitario y cantidad del comprobante): se conserva lo que se teclea hasta `decimales` (10 por defecto en la cantidad, 2 en el
// monto salvo que se pida más), sin foco se ve con al menos 2 decimales (el monto) y lo que se ve es lo que se entrega. `1,5` es 1.5 en los dos.
//
// El DS no tiene jsdom: lo que hacen `onChange`, `onBlur` y las teclas vive en funciones puras de `lib/decimal` (`interpretarEntrada`, `acotarAlMinimo`, `moverValor`…), que se prueban por valor;
// y las pruebas de la fuente fijan que cada componente las llama con los argumentos correctos (si alguien vuelve a redondear a 2 o a leer «1,5» como 15, algo se pone en rojo).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  acotarAlMinimo,
  acotarDecimales,
  cambioAlSalir,
  enfocaAlPulsar,
  admiteNegativos,
  ajustarDecimal,
  analizarDecimal,
  interpretarEntrada,
  moverValor,
  parsearDecimal,
  pasoConModificadores,
  textoConDecimales,
  textoDeDecimal,
  valorFinito,
} from "../../src/lib/decimal.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");
const { StepperNumerico } = await cargarTsx("components/formularios/stepper-numerico");

const fuente = (ruta) => readFileSync(fileURLToPath(new URL(`../../src/${ruta}`, import.meta.url)), "utf8").replaceAll("\r\n", "\n");
const monto = fuente("components/formularios/entrada-monto.tsx");
const stepper = fuente("components/formularios/stepper-numerico.tsx");

const html = (Componente, props) => renderToStaticMarkup(createElement(Componente, props));
/** El `value` del `<input>` (el texto que se ve sin foco, que es lo que pinta el servidor). */
const visto = (marcado) => marcado.match(/<input[^>]*\svalue="([^"]*)"/)?.[1];

const MONTO = { id: "p", onCambio() {} };
const CANTIDAD = { id: "c", onCambio() {} };

test("EntradaMonto sin foco: al menos 2 decimales, con separador de miles y sin cortar los que tenga de más (decimales={10})", () => {
  const caso = (valor) => visto(html(EntradaMonto, { ...MONTO, valor, decimales: 10 }));
  assert.equal(caso(118), "118.00");
  assert.equal(caso(118.5), "118.50");
  assert.equal(caso(0.1), "0.10");
  assert.equal(caso(1180), "1,180.00");
  assert.equal(caso(1180.5), "1,180.50");
  assert.equal(caso(100.123456), "100.123456");
  assert.equal(caso(0.12345), "0.12345");
  assert.equal(caso(2.0001), "2.0001");
  assert.equal(caso(null), "");
});

test("EntradaMonto con los valores por defecto sigue siendo un importe de 2 decimales", () => {
  const caso = (valor) => visto(html(EntradaMonto, { ...MONTO, valor }));
  assert.equal(caso(118), "118.00");
  assert.equal(caso(1234.5), "1,234.50");
  assert.equal(caso(100.126), "100.13", "lo que tenga de más se muestra redondeado a 2");
});

test("EntradaMonto: `decimalesMinimos` rellena con ceros hasta ahí y nunca pasa de `decimales`", () => {
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: 5, decimales: 4, decimalesMinimos: 4 })), "5.0000");
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: 5, decimales: 0, decimalesMinimos: 2 })), "5");
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: 5, decimales: 3, decimalesMinimos: 0 })), "5");
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: 5.5, decimales: 3, decimalesMinimos: 0 })), "5.5");
  // Más de 10 no existe: SUNAT admite 10.
  assert.equal(acotarDecimales(25), 10);
  assert.equal(acotarDecimales(-1), 0);
});

test("el texto con foco es el mismo número con los mismos ceros, sin separador de miles: no salta de formato al enfocar", () => {
  const conFoco = (valor) => textoConDecimales(valor, { minimos: 2, maximos: 10 });
  assert.equal(conFoco(118), "118.00");
  assert.equal(conFoco(118.5), "118.50");
  assert.equal(conFoco(1180), "1180.00");
  assert.equal(conFoco(100.123456), "100.123456");
  assert.equal(conFoco(null), "");
  const sinFoco = (valor) => textoConDecimales(valor, { minimos: 2, maximos: 10, miles: true });
  for (const v of [118, 118.5, 0.1, 1180, 100.123456]) {
    assert.equal(sinFoco(v).replaceAll(",", ""), conFoco(v), `${v}: lo mismo con y sin foco, salvo los miles`);
  }
});

test("lo que se teclea se conserva hasta `decimales` y el valor entregado es el número escrito (precio con decimales={10})", () => {
  const leer = (texto, decimales = 10) => interpretarEntrada(texto, { decimales, comaEsMiles: true }).valor;
  assert.equal(leer("118"), 118);
  assert.equal(leer("118.5"), 118.5);
  assert.equal(leer("118.555"), 118.555, "ya no se redondea a 2 al teclear");
  assert.equal(leer("100.123456"), 100.123456);
  assert.equal(leer("0.12345"), 0.12345);
  assert.equal(leer("0.123456789012"), 0.123456789, "lo que pasa de 10 se redondea a 10");
  assert.equal(leer("118.555", 2), 118.56, "con los 2 por defecto sigue redondeando");
  assert.equal(leer("1,180.50"), 1180.5);
  assert.equal(leer("1.180,50"), 1180.5);
  assert.equal(leer("1180,50"), 1180.5);
});

test("EntradaMonto es dinero: no adivina «1,180» aunque admita 10 decimales (comaEsMiles lo vuelve ambiguo)", () => {
  assert.deepEqual(analizarDecimal("1,180", { decimales: 10, comaEsMiles: true }), { valor: null, invalido: "ambiguo" });
  assert.deepEqual(analizarDecimal("2,500", { decimales: 10, comaEsMiles: true }), { valor: null, invalido: "ambiguo" });
  assert.equal(analizarDecimal("0,125", { decimales: 10, comaEsMiles: true }).valor, 0.125, "con cero delante es decimal");
  assert.equal(analizarDecimal("1,5", { decimales: 10, comaEsMiles: true }).valor, 1.5);
  assert.equal(analizarDecimal("1,1805", { decimales: 10, comaEsMiles: true }).valor, 1.1805, "con 4 dígitos detrás es decimal");
  // Sin la opción rige la regla de siempre para los otros campos: con 3 o más decimales la coma con 3 dígitos es decimal.
  assert.equal(parsearDecimal("1,180", 10), 1.18);
  assert.equal(parsearDecimal("1,180", 2), 1180);
  // El monto la pasa en su `onChange` (si se quita, «1,180» en un precio vuelve a leerse 1.18 en silencio).
  assert.match(monto, /analizarDecimal\(nuevo, \{ decimales: maximos, permitirNegativo, comaEsMiles: true \}\)/);
});

test("el redondeo no altera lo que ya cabe: 262144.03, y todo valor de 2 decimales, sale tal cual con 10 decimales", () => {
  assert.equal(interpretarEntrada("262144.03", { decimales: 10 }).valor, 262144.03);
  assert.equal(ajustarDecimal(262144.03, 10), 262144.03);
  assert.equal(ajustarDecimal(262211.2457, 10), 262211.2457);
  // Barrido: valores de 2 decimales (con la cadena más corta del número como texto) en rangos que cruzan 2^18 y llegan a 1 000 000.
  const fallos = [];
  for (const [desde, hasta] of [[262000, 262400], [524200, 524400], [999800, 1000000]]) {
    for (let centimos = desde * 100; centimos <= hasta * 100; centimos++) {
      const texto = (centimos / 100).toFixed(2);
      const n = interpretarEntrada(texto, { decimales: 10 }).valor;
      if (n !== Number(texto)) fallos.push(`${texto} → ${n}`);
    }
  }
  assert.deepEqual(fallos.slice(0, 5), []);
  // Los valores con 4 y 6 decimales también.
  for (const texto of ["262211.2457", "999999.999999", "524288.000001", "300000.123456"]) assert.equal(interpretarEntrada(texto, { decimales: 10 }).valor, Number(texto), texto);
});

test("con decimales de más se sigue redondeando como siempre: 1.005 → 1.01, 10.075 → 10.07 (como en `main`), 0.1 + 0.2 → 0.3", () => {
  assert.equal(ajustarDecimal(1.005, 2), 1.01);
  assert.equal(ajustarDecimal(10.075, 2), 10.07);
  assert.equal(ajustarDecimal(0.1 + 0.2, 10), 0.3);
  assert.equal(ajustarDecimal(2.5, 0), 2, "con 0 decimales se trunca");
  assert.equal(ajustarDecimal(12.345, 2, 12.34), 12.34, "y se acota a `max`");
});

test("con 12 enteros y 10 decimales el redondeo no pierde cifras", () => {
  assert.equal(ajustarDecimal(123456789012.5, 10), 123456789012.5);
  assert.equal(ajustarDecimal(999999999999, 10), 999999999999);
  assert.equal(ajustarDecimal(123456789012.123456, 10), 123456789012.123456);
  // Con más decimales que `decimales` y muchas cifras se redondea sin multiplicar.
  assert.equal(ajustarDecimal(123456789012.123456789, 3), 123456789012.123);
});

test("Cantidad: «1,5» es 1.5 (no 15), «1.180,50» es 1180.5, y se conserva hasta 10 decimales", () => {
  const leer = (texto, decimales = 10) => interpretarEntrada(texto, { decimales, negativo: false }).valor;
  assert.equal(leer("1,5"), 1.5);
  assert.equal(leer("2,25"), 2.25);
  assert.equal(leer("0,5"), 0.5);
  assert.equal(leer("1.180,50"), 1180.5);
  assert.equal(leer("2.5"), 2.5);
  assert.equal(leer("0.123456"), 0.123456);
  assert.equal(leer("100.123456789012"), 100.123456789);
  // Con `decimales >= 3` una coma con 3 dígitos es decimal («1,500» = 1.5): se declara en el changelog; para conteos enteros, `decimales={0}`.
  assert.equal(leer("1,500"), 1.5);
  assert.equal(leer("1,500", 0), 1500);
});

test("cada componente interpreta lo tecleado con `interpretarEntrada` y los decimales de su prop (no con otro parser ni con 2 fijo)", () => {
  assert.match(monto, /analizarDecimal\(nuevo, \{ decimales: maximos/);
  assert.match(stepper, /interpretarEntrada\(e\.target\.value, \{ decimales: dec, max, negativo \}\)/);
  assert.doesNotMatch(monto, /ajustarDecimal\(n, 2\)|parsearDecimal\(limpio, 2\)/);
  assert.doesNotMatch(stepper, /replace\(\/,\/g|Number\(e\.target\.value/);
});

test("StepperNumerico muestra el valor completo, sin cortarlo a 3 decimales ni rellenarlo, y nunca en notación exponencial", () => {
  const caso = (valor, extra = {}) => visto(html(StepperNumerico, { ...CANTIDAD, valor, ...extra }));
  assert.equal(caso(1), "1");
  assert.equal(caso(2.5), "2.5");
  assert.equal(caso(0.123456), "0.123456");
  assert.equal(caso(100.1234567891), "100.1234567891");
  assert.equal(caso(null), "");
  assert.equal(caso(5e-7), "0.0000005");
  assert.equal(caso(1e-7), "0.0000001");
  assert.equal(caso(0.1 + 0.2), "0.3", "un resto de coma flotante del padre no se ve");
  assert.equal(caso(1180.5), "1180.5");
  assert.equal(caso(1500), "1500", "sin separador de miles");
  // Lo que lee el lector de pantalla es lo que se ve: `aria-valuenow` redondeado a `decimales` y `aria-valuetext` con el mismo texto, nunca «0.30000000000000004» ni «1e-7».
  const aria = (valor) => {
    const marcado = html(StepperNumerico, { ...CANTIDAD, valor });
    return { ahora: marcado.match(/aria-valuenow="([^"]*)"/)?.[1], texto: marcado.match(/aria-valuetext="([^"]*)"/)?.[1] };
  };
  assert.deepEqual(aria(0.1 + 0.2), { ahora: "0.3", texto: "0.3" });
  assert.deepEqual(aria(1e-7), { ahora: "1e-7", texto: "0.0000001" });
  assert.deepEqual(aria(2.5), { ahora: "2.5", texto: "2.5" });
  assert.deepEqual(aria(null), { ahora: undefined, texto: undefined });
  assert.match(stepper, /aria-valuetext=\{actual === null \? undefined : texto\(actual\)\}/);
  assert.match(stepper, /aria-valuenow=\{actual === null \? undefined : ajustarDecimal\(actual, dec\)\}/);
});

test("con `decimales={0}` un valor no entero del padre se ve, se anuncia y se mueve con la misma regla (se trunca): 2.7 es 2", () => {
  const marcado = html(StepperNumerico, { ...CANTIDAD, valor: 2.7, decimales: 0 });
  assert.equal(visto(marcado), "2");
  assert.match(marcado, /aria-valuenow="2"/);
  assert.match(marcado, /aria-valuetext="2"/);
  // ↑ desde lo que se ve (2) da 3: cambia lo visible.
  assert.equal(moverValor(ajustarDecimal(2.7, 0), 1, { decimales: 0 }), 3);
  assert.match(stepper, /textoConDecimales\(v === null \? null : ajustarDecimal\(v, dec\), \{ minimos: 0, maximos: dec \}\)/);
  // Con decimales no pasa nada raro: 2.7 con 1 decimal se ve 2.7.
  assert.equal(visto(html(StepperNumerico, { ...CANTIDAD, valor: 2.7, decimales: 1 })), "2.7");
});

test("el texto editable de una cantidad no es nunca «5e-7»: al teclear un dígito más no se convierte en 571", () => {
  const editable = textoConDecimales(5e-7, { minimos: 0, maximos: 10 });
  assert.equal(editable, "0.0000005");
  assert.equal(interpretarEntrada(`${editable}1`, { decimales: 10 }).valor, 0.00000051);
  assert.equal(interpretarEntrada("5e-71", { decimales: 10 }).valor, 571, "lo que pasaba con String(5e-7): por eso el stepper ya no lo usa");
  assert.doesNotMatch(stepper, /textoDeDecimal/);
});

test("StepperNumerico: el campo es de texto con rol spinbutton, y los botones llevan sus nombres (traducibles) y aria-controls", () => {
  const marcado = html(StepperNumerico, { ...CANTIDAD, valor: 3, min: 0, max: 9, etiquetaDisminuir: "Less", etiquetaAumentar: "More" });
  assert.match(marcado, /<input[^>]*type="text"/);
  assert.match(marcado, /role="spinbutton"/);
  assert.match(marcado, /aria-valuenow="3"/);
  assert.match(marcado, /aria-valuemin="0"/);
  assert.match(marcado, /aria-valuemax="9"/);
  assert.match(marcado, /aria-label="Less"[^>]*aria-controls="c"|aria-controls="c"[^>]*aria-label="Less"/);
  assert.match(marcado, /aria-label="More"[^>]*aria-controls="c"|aria-controls="c"[^>]*aria-label="More"/);
  // En el mínimo y en el máximo se deshabilita el botón que ya no puede ir más allá.
  assert.match(html(StepperNumerico, { ...CANTIDAD, valor: 0, min: 0 }), /<button[^>]*aria-label="Disminuir"[^>]*disabled|<button[^>]*disabled[^>]*aria-label="Disminuir"/);
  assert.match(html(StepperNumerico, { ...CANTIDAD, valor: 9, max: 9 }), /<button[^>]*aria-label="Aumentar"[^>]*disabled|<button[^>]*disabled[^>]*aria-label="Aumentar"/);
});

test("StepperNumerico: el foco vuelve al campo tras pulsar ± (mousedown sin quitárselo, y focus al pulsar), Inicio/Fin y Mayús/Alt con las flechas", () => {
  assert.equal([...stepper.matchAll(/onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/g)].length, 2, "los dos botones");
  assert.match(stepper, /e\.key === "Home" && min !== undefined/);
  assert.match(stepper, /e\.key === "End" && max !== undefined/);
  assert.match(stepper, /pasoConModificadores\(sumando, \{ shift: e\.shiftKey, alt: e\.altKey \}\)/);
  assert.equal(pasoConModificadores(1, {}), 1);
  assert.equal(pasoConModificadores(1, { shift: true }), 10);
  assert.equal(pasoConModificadores(1, { alt: true }), 0.1);
  assert.equal(moverValor(2, 1, { paso: pasoConModificadores(1, { alt: true }), decimales: 10 }), 2.1);
});

test("con el dedo o un lápiz, pulsar ± no le da el foco al campo (abriría el teclado en cada toque); con un mouse sí", () => {
  assert.equal(enfocaAlPulsar("mouse"), true);
  assert.equal(enfocaAlPulsar(undefined), true);
  assert.equal(enfocaAlPulsar("touch"), false);
  assert.equal(enfocaAlPulsar("pen"), false);
  // Los dos botones guardan el tipo de puntero en `pointerdown` y `pulsar` lo consulta antes de enfocar.
  assert.equal([...stepper.matchAll(/onPointerDown=\{\(e\) => \{\s*puntero\.current = e\.pointerType;\s*\}\}/g)].length, 2);
  assert.match(stepper, /if \(enfocaAlPulsar\(puntero\.current\)\) campo\.current\?\.focus\(\);\s*mover\(direccion\);/);
  // El foco que se mantiene (mousedown sin quitárselo) no depende del tipo de puntero.
  assert.equal([...stepper.matchAll(/onMouseDown=\{\(e\) => e\.preventDefault\(\)\}/g)].length, 2);
});

test("el ancho del campo no depende de `field-sizing`: `size` sigue al texto con un mínimo de 3", () => {
  assert.match(stepper, /size=\{Math\.max\(3, mostrado\.length\)\}/);
  assert.doesNotMatch(stepper, /field-sizing/);
  assert.match(visto(html(StepperNumerico, { ...CANTIDAD, valor: 1 })), /^1$/);
  assert.match(html(StepperNumerico, { ...CANTIDAD, valor: 1 }), /size="3"/);
  assert.match(html(StepperNumerico, { ...CANTIDAD, valor: 0.1234567891 }), /size="12"/);
});

test("al salir del campo, un valor por debajo de `min` vuelve a `min`", () => {
  assert.equal(acotarAlMinimo(-3, 0), 0);
  assert.equal(acotarAlMinimo(2, 0), 2);
  assert.equal(acotarAlMinimo(0, 0), 0);
  assert.equal(acotarAlMinimo(null, 0), null, "vacío sigue vacío");
  assert.equal(acotarAlMinimo(-3, undefined), -3);
  // Lo que se confirma al salir: `min` si quedó por debajo y nada si no hay nada que cambiar.
  assert.equal(cambioAlSalir(-3, 0), 0);
  assert.equal(cambioAlSalir(2, 0), undefined);
  assert.equal(cambioAlSalir(0, 0), undefined);
  assert.equal(cambioAlSalir(null, 0), undefined);
  assert.equal(cambioAlSalir(-3, undefined), undefined);
  // El componente confirma lo que devuelve (si se descarta el resultado, un valor por debajo de `min` se queda).
  assert.match(stepper, /const cambio = cambioAlSalir\(actual, min\);\s*if \(cambio !== undefined\) confirmar\(cambio\);/);
});

test("el componente toma la regla de negativos de `admiteNegativos(min)` (no un valor fijo)", () => {
  assert.match(stepper, /const negativo = admiteNegativos\(min\);/);
  assert.match(stepper, /interpretarEntrada\(e\.target\.value, \{ decimales: dec, max, negativo \}\)/);
});

test("negativos: la misma regla al teclear y al pulsar ↓ (se admiten solo sin `min` o con `min` negativo)", () => {
  assert.equal(admiteNegativos(undefined), true);
  assert.equal(admiteNegativos(-5), true);
  assert.equal(admiteNegativos(0), false);
  assert.equal(admiteNegativos(1), false);
  // Sin `min`: ↓ desde 0 da −1 y se puede seguir tecleando «2» al final: −12, no 12.
  const bajado = moverValor(0, -1, { decimales: 10 });
  assert.equal(bajado, -1);
  assert.equal(interpretarEntrada(`${textoDeDecimal(bajado)}2`, { decimales: 10, negativo: admiteNegativos(undefined) }).valor, -12);
  // Con `min={0}`: ↓ desde 0 se queda en 0 y no se teclea el signo.
  assert.equal(moverValor(0, -1, { min: 0, decimales: 10 }), 0);
  assert.equal(interpretarEntrada("-5", { decimales: 10, negativo: admiteNegativos(0) }).valor, 5);
});

test("un `NaN` del padre o en `decimales` no rompe el campo: no hay `aria-valuenow=\"NaN\"` ni excepción", () => {
  assert.equal(valorFinito(Number.NaN), null);
  assert.equal(valorFinito(Number.POSITIVE_INFINITY), null);
  assert.equal(valorFinito(3), 3);
  assert.equal(acotarDecimales(Number.NaN), 2);
  assert.equal(acotarDecimales(Number.NaN, 10), 10);
  const stepperNaN = html(StepperNumerico, { ...CANTIDAD, valor: Number.NaN });
  assert.equal(visto(stepperNaN), "");
  assert.doesNotMatch(stepperNaN, /aria-valuenow/);
  assert.equal(visto(html(StepperNumerico, { ...CANTIDAD, valor: 1, decimales: Number.NaN })), "1");
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: Number.NaN })), "");
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: 5, decimales: Number.NaN })), "5.00");
  assert.equal(visto(html(EntradaMonto, { ...MONTO, valor: 5, decimales: 4, decimalesMinimos: Number.NaN })), "5.00");
});

test("moverValor: suma o resta el paso sin errores de coma flotante y respeta min y max", () => {
  assert.equal(moverValor(1, 1, { decimales: 10 }), 2);
  assert.equal(moverValor(null, 1, { decimales: 10 }), 1);
  assert.equal(moverValor(0.1, 1, { paso: 0.2, decimales: 10 }), 0.3, "0.1 + 0.2 no es 0.30000000000000004");
  assert.equal(moverValor(0, -1, { min: 0, decimales: 10 }), 0);
  assert.equal(moverValor(9, 1, { max: 9, decimales: 10 }), 9);
  assert.equal(moverValor(2.5, 1, { decimales: 10 }), 3.5);
  assert.equal(moverValor(2.5, -1, { min: 1, decimales: 0 }), 1, "con decimales 0 el resultado es entero y respeta el mínimo");
});
