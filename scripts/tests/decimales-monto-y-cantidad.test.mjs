// `EntradaMonto` y `StepperNumerico` con decimales (precio unitario y cantidad del comprobante): se conserva lo que se teclea hasta `decimales` (10 por defecto en la cantidad, 2 en el
// monto salvo que se pida más), sin foco se ve con al menos 2 decimales (el monto) y lo que se ve es lo que se entrega. `1,5` es 1.5 en los dos.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acotarDecimales, ajustarDecimal, interpretarEntrada, moverValor, textoConDecimales, textoDeDecimal } from "../../src/lib/decimal.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");
const { StepperNumerico } = await cargarTsx("components/formularios/stepper-numerico");

const html = (Componente, props) => renderToStaticMarkup(createElement(Componente, props));
/** El `value` del `<input>` (el texto que se ve sin foco, que es lo que pinta el servidor). */
const visto = (marcado) => marcado.match(/<input[^>]*\svalue="([^"]*)"/)?.[1];

const MONTO = { id: "p", onCambio() {} };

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
  const leer = (texto, decimales = 10) => interpretarEntrada(texto, { decimales }).valor;
  assert.equal(leer("118"), 118);
  assert.equal(leer("118.5"), 118.5);
  assert.equal(leer("118.555"), 118.555, "ya no se redondea a 2 al teclear");
  assert.equal(leer("100.123456"), 100.123456);
  assert.equal(leer("0.12345"), 0.12345);
  assert.equal(leer("0.123456789012"), 0.1234567890, "lo que pasa de 10 se redondea a 10");
  assert.equal(leer("118.555", 2), 118.56, "con los 2 por defecto sigue redondeando");
  assert.equal(leer("1,180.50"), 1180.5);
  assert.equal(leer("1.180,50"), 1180.5);
});

test("con 12 enteros y 10 decimales el redondeo no pierde cifras", () => {
  assert.equal(ajustarDecimal(123456789012.5, 10), 123456789012.5);
  assert.equal(ajustarDecimal(999999999999.0000000001, 10), 999999999999.0000000001);
  assert.equal(ajustarDecimal(0.1 + 0.2, 10), 0.3);
});

test("Cantidad: «1,5» es 1.5 (no 15), «1.180,50» es 1180.5, y se conserva hasta 10 decimales", () => {
  const leer = (texto, decimales = 10) => interpretarEntrada(texto, { decimales }).valor;
  assert.equal(leer("1,5"), 1.5);
  assert.equal(leer("2,25"), 2.25);
  assert.equal(leer("0,5"), 0.5);
  assert.equal(leer("1.180,50"), 1180.5);
  assert.equal(leer("2.5"), 2.5);
  assert.equal(leer("0.123456"), 0.123456);
  assert.equal(leer("100.123456789012"), 100.1234567890);
});

test("StepperNumerico muestra el valor completo, sin cortarlo a 3 decimales ni rellenarlo", () => {
  const caso = (valor, extra = {}) => visto(html(StepperNumerico, { id: "c", onCambio() {}, valor, ...extra }));
  assert.equal(caso(1), "1");
  assert.equal(caso(2.5), "2.5");
  assert.equal(caso(0.123456), "0.123456");
  assert.equal(caso(100.1234567891), "100.1234567891");
  assert.equal(caso(null), "");
});

test("StepperNumerico: el campo es de texto con rol spinbutton, y los botones llevan sus nombres (traducibles)", () => {
  const marcado = html(StepperNumerico, { id: "c", valor: 3, onCambio() {}, min: 0, max: 9, etiquetaDisminuir: "Less", etiquetaAumentar: "More" });
  assert.match(marcado, /<input[^>]*type="text"/);
  assert.match(marcado, /role="spinbutton"/);
  assert.match(marcado, /aria-valuenow="3"/);
  assert.match(marcado, /aria-valuemin="0"/);
  assert.match(marcado, /aria-valuemax="9"/);
  assert.match(marcado, /aria-label="Less"/);
  assert.match(marcado, /aria-label="More"/);
  // En el mínimo y en el máximo se deshabilita el botón que ya no puede ir más allá.
  assert.match(html(StepperNumerico, { id: "c", valor: 0, onCambio() {}, min: 0 }), /<button[^>]*aria-label="Disminuir"[^>]*disabled|<button[^>]*disabled[^>]*aria-label="Disminuir"/);
  assert.match(html(StepperNumerico, { id: "c", valor: 9, onCambio() {}, max: 9 }), /<button[^>]*aria-label="Aumentar"[^>]*disabled|<button[^>]*disabled[^>]*aria-label="Aumentar"/);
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

test("el texto editable de un número no tiene ceros de relleno en la cantidad (textoDeDecimal): 2.5 es 2.5", () => {
  assert.equal(textoDeDecimal(2.5), "2.5");
  assert.equal(textoDeDecimal(3), "3");
});
