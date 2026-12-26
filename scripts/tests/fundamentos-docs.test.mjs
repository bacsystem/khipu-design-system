// Las páginas de «Empezar» y «Fundamentos» (#325): los valores que pintan salen de los tokens y del código, no de copias.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { declaraciones, bloque, tokensDeColor, familia, leerEstilos } = await cargarTsx("app/_docs/tokens");
const { CLASES_DE_TEXTO, RADIOS } = await cargarTsx("app/_docs/clases-tema");

const { PARES } = await import("../verificar-contraste.mjs");
const pintar = async (ruta) => renderToStaticMarkup(createElement((await cargarTsx(`app/(docs)/${ruta}/page`)).default));

const RUTAS = ["empezar/instalacion", "empezar/temas", "fundamentos/colores", "fundamentos/tipografia", "fundamentos/alturas", "fundamentos/iconos", "fundamentos/movimiento"];

test("las 7 páginas existen y cada `seccion` es un título de docs/design-system.md", () => {
  const titulos = [...readFileSync("docs/design-system.md", "utf8").matchAll(/^#{2,4} (.+)$/gm)].map((m) => m[1].trim());
  for (const ruta of RUTAS) {
    const archivo = `src/app/(docs)/${ruta}/page.tsx`;
    assert.ok(existsSync(archivo), ruta);
    const seccion = readFileSync(archivo, "utf8").match(/<PaginaGuia slug="[^"]+" seccion="([^"]+)"/)?.[1];
    if (ruta !== "empezar/instalacion") assert.ok(titulos.includes(seccion), `${ruta}: «${seccion}»`);
  }
});

test("declaraciones y bloque leen solo lo pedido, sin comentarios, y la última gana", () => {
  const css = ":root {\n  /* --falso: 1; */\n  --a: 1px;\n  --a: 2px;\n}\n.dark {\n  --a: 3px;\n}\n";
  assert.deepEqual([...declaraciones(bloque(css, ":root"))], [["a", "2px"]]);
  assert.deepEqual([...declaraciones(bloque(css, ".dark"))], [["a", "3px"]]);
  assert.throws(() => bloque(css, ".otro"), /otro/);
});

test("los colores salen del tema y de tokens.css", () => {
  const colores = tokensDeColor("@theme inline {\n --color-a: var(--a);\n --color-sin-valor: var(--sin-valor);\n --radius-lg: 1px;\n}", ":root {\n --a: #111111;\n}\n.dark {\n --b: #222222;\n}");
  assert.deepEqual(colores, [{ nombre: "a", claro: "#111111", oscuro: undefined }]);
  const reales = tokensDeColor();
  assert.ok(reales.length > 40, String(reales.length));
  assert.equal(reales.find((c) => c.nombre === "background").claro, declaraciones(bloque(leerEstilos("tokens.css"), ":root")).get("background"));
});

test("cada tamaño de texto del tema tiene su clase escrita entera, y los radios son los que acepta `verificar`", () => {
  const textos = familia("text").map((t) => t.nombre).filter((n) => !n.startsWith("display"));
  assert.deepEqual(Object.keys(CLASES_DE_TEXTO).sort(), textos.sort());
  for (const [nombre, clase] of Object.entries(CLASES_DE_TEXTO)) assert.equal(clase, `text-${nombre}`);
  assert.deepEqual(Object.keys(RADIOS), ["md", "lg", "xl", "full"]);
  for (const [nombre, { clase }] of Object.entries(RADIOS)) assert.equal(clase, `rounded-${nombre}`);
});

test("Colores, Tipografía, Alturas e Instalación pintan los valores que leen", async () => {
  const colores = await pintar("fundamentos/colores");
  const escapar = (v) => renderToStaticMarkup(createElement("i", null, v)).slice(3, -4);
  for (const { nombre, claro, oscuro } of tokensDeColor()) {
    // Dentro de la ficha de ese token: un valor copiado a mano deja de coincidir.
    const ficha = colores.split("<li").find((trozo) => trozo.includes(`>--${nombre}</p>`));
    assert.ok(ficha?.includes(`background:var(--${nombre})`), nombre);
    const texto = ficha.replaceAll("<!-- -->", "");
    assert.ok(texto.includes(`>claro: ${escapar(claro)}<`), `claro de ${nombre}`);
    assert.ok(texto.includes(`>oscuro: ${escapar(oscuro ?? "el mismo")}<`), `oscuro de ${nombre}`);
  }
  const tipografia = (await pintar("fundamentos/tipografia")).replaceAll("<!-- -->", "");
  for (const { nombre, valor } of familia("text")) assert.ok(tipografia.includes(`text-${nombre} · ${escapar(valor)}<`), `text-${nombre}`);
  const alturas = await pintar("fundamentos/alturas");
  for (const { nombre, valor } of familia("radius")) {
    if (nombre in RADIOS) assert.ok(alturas.includes(`>${escapar(valor)}<`), `radio ${nombre}`);
    else assert.ok(!alturas.includes(`>rounded-${nombre}<`), `radio ${nombre}`);
  }
  for (const { valor } of familia("spacing")) assert.ok(alturas.includes(valor), valor);
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  assert.ok((await pintar("empezar/instalacion")).includes(`khipu-design-system#v${version}`));
});

test("los pares de Colores son exactamente los que mide check:contraste", async () => {
  const colores = (await pintar("fundamentos/colores")).replaceAll("<!-- -->", "");
  const pintados = [...colores.matchAll(/color:var\(--([\w-]+)\)">([\w-]+) sobre ([\w-]+)</g)].map((m) => [m[2], m[3]]);
  assert.deepEqual(pintados, PARES.map(([texto, fondo]) => [texto.slice(2), fondo.slice(2)]));
  assert.ok(colores.includes("background:var(--primary);color:var(--primary-foreground)"));
});

test("cada variante que mostraba la galería retirada sigue en la página de su componente (#325)", () => {
  const variantes = {
    "tabla-datos/demo": ["ACCION_MASIVA_PELIGRO}"],
    "metricas/demo": [/<Kpi [^>]*tono="ok" valorConTono/],
    "graficos/demo": [/^\s+plano$/m, "rotuloVisible={", "tituloDeCategoria={", "etiquetadoPor="],
    "tabla-listado/demo": ["tarjetaMovil={", "filaActiva={", "onFila={", "pie={{"],
    "aviso-responsivo/demos": ['tono="peligro"'],
    "tabs/demos": ["controla="],
    "pill/demos": ['punto="metido"', "atributosMarca={"],
    "centro-notificaciones/demos": ["verTodas={"],
  };
  for (const [archivo, marcas] of Object.entries(variantes)) {
    const fuente = readFileSync(`src/app/(docs)/componentes/${archivo}.tsx`, "utf8");
    for (const marca of marcas) assert.match(fuente, typeof marca === "string" ? new RegExp(marca.replace(/[{}]/g, "\\$&")) : marca, `${archivo}: ${marca}`);
  }
});

test("los comandos y las rutas largas de las plantillas se parten en vez de cortarse en el teléfono", async () => {
  const { PaginaComponente, SIN_CORTE } = await cargarTsx("app/_docs/pagina-componente");
  const html = renderToStaticMarkup(createElement(PaginaComponente, { slug: "button", modulo: "ui/button", codigo: "x" }));
  assert.match(SIN_CORTE, /whitespace-pre-wrap/);
  assert.equal(html.split("whitespace-pre-wrap").length - 1, 2);
});
