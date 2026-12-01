// CodigoQR: SVG en línea con nombre accesible, determinista, con la zona de silencio de 4 módulos y colores solo por token.
// La matriz se comprueba sin un lector de QR: forma (versión ↔ lado), patrones de búsqueda, zona de silencio, ida y vuelta
// del <path> a la matriz y la información de formato decodificada (nivel de corrección + máscara con su BCH).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { CodigoQR, matrizQR, rutaModulosQR, ladoEnPixelesQR, ZONA_SILENCIO_QR } = await cargarTsx("components/patrones/codigo-qr");

// Fixtures doradas (fixtures/codigo-qr.json): el `d` del path de dos entradas fijas, una otpauth ASCII y otra con tildes y
// ñ (UTF-8). Se verificaron una vez, fuera de la suite, con lectores reales: cada `d` se pintó en un SVG (fondo #e4e4e9,
// módulos #16181d, 8 px por módulo), `rsvg-convert` lo pasó a PNG y macOS CoreImage (CIDetector QR) y Vision
// (VNDetectBarcodesRequest) leyeron exactamente `valor`, carácter por carácter; también el SVG real de CodigoQR a 192 px.
// Si cambia la codificación (versión de uqr, máscara), regenera las fixtures y repite esa lectura antes de aceptarlas.
const FIXTURES = JSON.parse(readFileSync(new URL("./fixtures/codigo-qr.json", import.meta.url), "utf8"));

const OTPAUTH = "otpauth://totp/Wanka:ana%40example.com?secret=JBSWY3DPEHPK3PXP&issuer=Wanka&algorithm=SHA1&digits=6&period=30";
const html = (props) => renderToStaticMarkup(createElement(CodigoQR, { valor: OTPAUTH, etiqueta: "Código QR de 2FA", ...props }));
const atributo = (marcado, nombre) => marcado.match(new RegExp(`${nombre}="([^"]*)"`))?.[1];

/** Vuelve a pintar la matriz a partir del `d` del path (solo usa M x y h n v1 h-n z). */
function matrizDeRuta(d, lado) {
  const m = Array.from({ length: lado }, () => Array(lado).fill(false));
  for (const [, x, y, n] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
    for (let i = 0; i < Number(n); i++) m[Number(y)][Number(x) + i] = true;
  }
  assert.equal(d.replace(/M(\d+) (\d+)h(\d+)v1h-\3z/g, ""), "", "el path solo tiene tiras de una fila");
  return m;
}

/** Lee los 15 bits de formato de la copia junto al buscador de arriba a la izquierda (ISO/IEC 18004 §7.9). */
function leerFormato(modulos) {
  const z = ZONA_SILENCIO_QR;
  const en = (fila, col) => modulos[z + fila][z + col];
  const bits = [];
  for (let i = 0; i <= 5; i++) bits[i] = en(i, 8);
  bits[6] = en(7, 8);
  bits[7] = en(8, 8);
  bits[8] = en(8, 7);
  for (let i = 9; i < 15; i++) bits[i] = en(8, 14 - i);
  const crudo = bits.reduce((acc, b, i) => acc | ((b ? 1 : 0) << i), 0) ^ 0x5412;
  // BCH(15,5): el resto de dividir por el generador 0x537 debe ser 0.
  let resto = crudo;
  for (let i = 14; i >= 10; i--) if ((resto >> i) & 1) resto ^= 0x537 << (i - 10);
  const nivel = { 1: "L", 0: "M", 3: "Q", 2: "H" }[crudo >> 13];
  return { valido: resto === 0, nivel, mascara: (crudo >> 10) & 7 };
}

test("renderiza un <svg role=img> con el aria-label, el tamaño y el viewBox de la matriz", () => {
  const salida = html({ tamano: 160 });
  const { lado } = matrizQR(OTPAUTH, "M");
  assert.match(salida, /^<svg /);
  assert.equal(atributo(salida, "role"), "img");
  assert.equal(atributo(salida, "aria-label"), "Código QR de 2FA");
  assert.equal(lado, 53);
  assert.equal(atributo(salida, "width"), "159", "3 px por módulo: floor(160 / 53) · 53");
  assert.equal(atributo(salida, "height"), "159");
  assert.equal(atributo(salida, "viewBox"), `0 0 ${lado} ${lado}`);
  assert.equal(atributo(salida, "shape-rendering"), "crispEdges");
});

test("por defecto apunta a 192 px y usa corrección M", () => {
  const salida = html();
  assert.equal(atributo(salida, "width"), String(Math.floor(192 / 53) * 53));
  assert.equal(leerFormato(matrizQR(OTPAUTH).modulos).nivel, "M");
});

test("colores solo por token: fondo --codigo-foreground y módulos --codigo, sin hex, rgb ni style", () => {
  const salida = html();
  assert.match(salida, /<rect [^>]*class="fill-codigo-foreground"/);
  assert.match(salida, /<path [^>]*class="fill-codigo"/);
  assert.doesNotMatch(salida, /#[0-9a-f]{3,8}\b|rgba?\(|style=|fill="(?!none)/i);
});

test("la misma entrada da exactamente el mismo SVG; otra entrada u otro nivel, otro", () => {
  assert.equal(html(), html());
  assert.notEqual(html(), html({ valor: OTPAUTH.replace("JBSWY3DPEHPK3PXP", "KRSXG5CTMVRXEZLU") }));
  assert.notEqual(html(), html({ nivelCorreccion: "H" }));
});

test("la matriz cuadra con su versión y lleva 4 módulos de zona de silencio claros", () => {
  for (const nivel of ["L", "M", "Q", "H"]) {
    const { modulos, version, lado } = matrizQR(OTPAUTH, nivel);
    assert.ok(version >= 1 && version <= 40);
    assert.equal(lado, 4 * version + 17 + 2 * ZONA_SILENCIO_QR);
    assert.equal(modulos.length, lado);
    for (const fila of modulos) assert.equal(fila.length, lado);
    for (let y = 0; y < lado; y++) {
      for (let x = 0; x < lado; x++) {
        const enZona = Math.min(x, y, lado - 1 - x, lado - 1 - y) < ZONA_SILENCIO_QR;
        if (enZona) assert.equal(modulos[y][x], false, `módulo (${x},${y}) de la zona de silencio`);
      }
    }
  }
});

test("la versión es la mínima de la norma para 109 bytes: M → 7 (la 6 admite 106), L → 6; más corrección, más versión", () => {
  assert.equal(OTPAUTH.length, 109);
  assert.equal(matrizQR(OTPAUTH, "M").version, 7);
  assert.equal(matrizQR(OTPAUTH, "M").lado, 45 + 8);
  assert.equal(matrizQR(OTPAUTH, "L").version, 6);
  assert.ok(matrizQR(OTPAUTH, "H").version > matrizQR(OTPAUTH, "M").version);
  assert.equal(matrizQR("HELLO WORLD", "Q").version, 1);
});

test("los tres patrones de búsqueda 7×7 están en su sitio", () => {
  const { modulos, lado } = matrizQR(OTPAUTH);
  const z = ZONA_SILENCIO_QR;
  const n = lado - 2 * z;
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
    for (let dy = 0; dy < 7; dy++) {
      for (let dx = 0; dx < 7; dx++) {
        const anillo = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        assert.equal(modulos[z + fy + dy][z + fx + dx], anillo !== 2, `buscador (${fx},${fy}) módulo (${dx},${dy})`);
      }
    }
  }
});

test("la información de formato se decodifica: BCH válido, el nivel pedido y una máscara 0–7", () => {
  for (const nivel of ["L", "M", "Q", "H"]) {
    const formato = leerFormato(matrizQR(OTPAUTH, nivel).modulos);
    assert.equal(formato.valido, true, `BCH del formato con ${nivel}`);
    assert.equal(formato.nivel, nivel);
    assert.ok(formato.mascara >= 0 && formato.mascara <= 7);
  }
});

test("el <path> del SVG vuelve exactamente a la matriz (ningún módulo de más ni de menos)", () => {
  const { modulos, lado } = matrizQR(OTPAUTH);
  const d = atributo(html(), "d");
  assert.equal(d, rutaModulosQR(modulos));
  assert.deepEqual(matrizDeRuta(d, lado), modulos);
});

test("no usa canvas ni hooks: se renderiza en el servidor sin \"use client\"", () => {
  const fuente = readFileSync(new URL("../../src/components/patrones/codigo-qr.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(fuente, /^["']use client["']/m);
  assert.doesNotMatch(fuente, /getContext|document\.|window\.|useState|useEffect|fetch\(/);
});

test("golden: cada entrada fija da exactamente el path verificado con CoreImage y Vision", () => {
  assert.equal(FIXTURES.length, 2);
  assert.ok(FIXTURES.some((f) => /[ñéáú]/.test(f.valor)), "una fixture lleva tildes y ñ");
  for (const f of FIXTURES) {
    const { modulos, version, lado } = matrizQR(f.valor, f.nivel);
    assert.equal(version, f.version, f.valor);
    assert.equal(lado, f.lado, f.valor);
    assert.equal(rutaModulosQR(modulos), f.d, `matriz de ${f.valor}`);
    assert.equal(atributo(html({ valor: f.valor, nivelCorreccion: f.nivel }), "d"), f.d);
  }
});

test("golden: quitar o cambiar un carácter de la entrada ya no da el path verificado", () => {
  for (const f of FIXTURES) {
    assert.notEqual(rutaModulosQR(matrizQR(f.valor.slice(0, -1), f.nivel).modulos), f.d, "sin el último carácter");
    assert.notEqual(rutaModulosQR(matrizQR(f.valor.replace("secret=", "secret=A"), f.nivel).modulos), f.d, "con uno insertado");
  }
});

test("cada módulo mide px enteros: el lado real es floor(tamano / lado) · lado, como mucho tamano", () => {
  for (const tamano of [100, 128, 160, 192, 200, 256]) {
    const salida = html({ tamano });
    const { lado } = matrizQR(OTPAUTH);
    const px = Number(atributo(salida, "width"));
    assert.equal(px, Math.floor(tamano / lado) * lado);
    assert.equal(px, ladoEnPixelesQR(tamano, lado));
    assert.equal(px % lado, 0);
    assert.ok(px <= tamano && px > tamano - lado);
    assert.equal(atributo(salida, "height"), String(px));
  }
  assert.equal(ladoEnPixelesQR(20, 53), 53, "nunca menos de 1 px por módulo");
});

test("un valor que no cabe en un QR versión 40 lanza «Data too long»", () => {
  assert.throws(() => matrizQR("x".repeat(2332), "M"), /Data too long/);
  assert.doesNotThrow(() => matrizQR("x".repeat(2331), "M"));
});
