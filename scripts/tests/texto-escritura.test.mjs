// TextoEscritura: la secuencia (pura) y lo que pinta el servidor. La secuencia se prueba paso a paso: orden del ciclo, espera de
// cada fase, pausa final más larga, vuelta al principio y corte por letras. El HTML del servidor trae la última palabra
// completa (sin JS y con «reducir movimiento» es lo que se ve), sin cursor, oculto al lector y con el ancho reservado.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { TextoEscritura } = await cargarTsx("components/patrones/texto-escritura");
const { esperaEscritura, estadoInicialEscritura, siguienteEscritura, textoEscritura } = await cargarTsx("lib/escritura");
const { ESCRITURA } = await cargarTsx("lib/movimiento");

const PALABRAS = ["oficial", "técnico", "suboficial"];

/** Recorre `pasos` estados desde el inicial y devuelve el texto visible y la espera de cada uno. */
function recorrer(palabras, pasos, tiempos = ESCRITURA) {
  let estado = estadoInicialEscritura(palabras);
  const fotos = [{ texto: textoEscritura(palabras, estado), espera: esperaEscritura(palabras, estado, tiempos) }];
  for (let i = 0; i < pasos; i++) {
    estado = siguienteEscritura(palabras, estado);
    fotos.push({ texto: textoEscritura(palabras, estado), espera: esperaEscritura(palabras, estado, tiempos) });
  }
  return fotos;
}

test("la cadencia por defecto es la del diseño: 90 ms por letra, 50 ms al borrar, 1,2 s y 2,5 s de pausa", () => {
  assert.deepEqual({ ...ESCRITURA }, { teclear: 90, borrar: 50, pausa: 1200, pausaFinal: 2500 });
});

test("arranca con la última palabra completa y espera la pausa final", () => {
  const [inicio] = recorrer(PALABRAS, 0);
  assert.deepEqual(inicio, { texto: "suboficial", espera: ESCRITURA.pausaFinal });
});

test("tras la última palabra la borra letra a letra, queda vacía un instante y escribe «oficial»", () => {
  const textos = recorrer(PALABRAS, 17).map((f) => f.texto);
  const borrado = Array.from({ length: 11 }, (_, i) => "suboficial".slice(0, 10 - i));
  assert.deepEqual(textos.slice(0, 11), borrado);
  assert.equal(textos[10], "", "se queda un instante vacía");
  assert.deepEqual(textos.slice(11), ["o", "of", "ofi", "ofic", "ofici", "oficia", "oficial"]);
});

test("cada fase espera lo suyo: teclear, borrar, pausa en las intermedias y pausa final en la última", () => {
  const { teclear, borrar, pausa, pausaFinal } = ESCRITURA;
  const repetir = (n, ms) => Array(n).fill(ms);
  // Por palabra: sus letras menos la última se escriben, la completa espera la pausa y se borran todas (la última deja la palabra vacía).
  const palabra = (largo, pausaCompleta) => [...repetir(largo - 1, teclear), pausaCompleta, ...repetir(largo, borrar)];
  const esperado = [pausaFinal, ...repetir(10, borrar), ...palabra(7, pausa), ...palabra(7, pausa), ...repetir(9, teclear), pausaFinal];
  assert.deepEqual(recorrer(PALABRAS, esperado.length - 1).map((f) => f.espera), esperado);
});

test("el ciclo es oficial → técnico → suboficial y vuelve a empezar", () => {
  const completas = recorrer(PALABRAS, 120)
    .filter((f) => f.espera >= ESCRITURA.pausa)
    .map((f) => f.texto);
  assert.deepEqual(completas.slice(0, 7), ["suboficial", "oficial", "técnico", "suboficial", "oficial", "técnico", "suboficial"]);
});

test("las pausas se pueden cambiar con `tiempos`", () => {
  const [inicio] = recorrer(PALABRAS, 0, { ...ESCRITURA, pausaFinal: 9000 });
  assert.equal(inicio.espera, 9000);
});

test("corta por letras, no por unidades UTF-16: un emoji no se parte", () => {
  const palabras = ["a", "😀😀"];
  const medio = { palabra: 1, largo: 1, borrando: false };
  assert.equal(textoEscritura(palabras, medio), "😀");
  const textos = recorrer(palabras, 8).map((f) => f.texto);
  assert.ok(textos.every((t) => !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(t)), `sin mitades de pareja sustituta: ${textos.join(" | ")}`);
});

test("con una palabra vacía el ciclo no se atasca", () => {
  const textos = recorrer(["", "hola"], 12).map((f) => f.texto);
  assert.ok(textos.includes("hola"));
});

const html = (props) => renderToStaticMarkup(createElement(TextoEscritura, { palabras: PALABRAS, ...props }));

test("el servidor pinta la última palabra completa, sin cursor, y todo oculto al lector de pantalla", () => {
  const marcado = html();
  assert.match(marcado, /^<span data-slot="texto-escritura" aria-hidden="true" class="[^"]*\binline-grid\b/);
  assert.match(marcado, /<span class="relative col-start-1 row-start-1 justify-self-start">suboficial<\/span>/);
  assert.doesNotMatch(marcado, /animate-caret-blink/);
});

test("reserva el ancho de cada palabra sin repetir su texto en el DOM, y `className` va en la caja", () => {
  const marcado = html({ className: "bg-acento-superficie" });
  for (const palabra of PALABRAS) assert.match(marcado, new RegExp(`<span data-texto="${palabra}" class="invisible col-start-1 row-start-1 after:content-\\[attr\\(data-texto\\)\\]"></span>`));
  assert.equal(marcado.match(/suboficial/g).length, 2, "una vez en el atributo y otra en el texto visible; las demás solo en su atributo");
  assert.match(marcado, /class="[^"]*\bbg-acento-superficie\b/);
});

// H2 (review #144): cambiar `tiempos` reinicia el temporizador, no la animación. El motor guarda dónde va y sigue desde
// la palabra visible con la cadencia nueva.
const { crearEscritor } = await cargarTsx("lib/escritura");

test("H2: cambiar los tiempos sigue desde la palabra visible, no vuelve al estado inicial", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const vistos = [];
  const escritor = crearEscritor(PALABRAS, (estado) => vistos.push(textoEscritura(PALABRAS, estado)));
  let detener = escritor.iniciar(ESCRITURA);
  for (let ms = 0; ms < 10_000 && vistos.at(-1) !== "ofi"; ms += 10) t.mock.timers.tick(10);
  assert.equal(vistos.at(-1), "ofi", "llega a «ofi» con la cadencia por defecto");
  detener();

  const lentos = { ...ESCRITURA, teclear: 300, pausaFinal: 9000 };
  detener = escritor.iniciar(lentos);
  assert.equal(textoEscritura(PALABRAS, escritor.estado), "ofi", "el motor conserva la posición al cambiar los tiempos");
  t.mock.timers.tick(299);
  assert.equal(vistos.at(-1), "ofi", "espera la cadencia nueva");
  t.mock.timers.tick(1);
  assert.equal(vistos.at(-1), "ofic", "sigue escribiendo «oficial», no salta a «suboficia»");
  detener();
});

test("H2: detener cancela el temporizador pendiente", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const vistos = [];
  const detener = crearEscritor(PALABRAS, (estado) => vistos.push(estado)).iniciar(ESCRITURA);
  detener();
  t.mock.timers.tick(60_000);
  assert.deepEqual(vistos, []);
});
