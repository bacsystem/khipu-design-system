// Las páginas de «Empezar» y «Fundamentos» (#325): los valores que pintan salen de los tokens y del código, no de copias.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { declaraciones, bloque, tokensDeColor, familia, leerEstilos } = await cargarTsx("app/_docs/tokens");
const { CLASES_DE_TEXTO, CLASES_DE_RADIO } = await cargarTsx("app/_docs/clases-tema");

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

test("cada tamaño de texto y cada radio del tema tiene su clase escrita entera", () => {
  const textos = familia("text").map((t) => t.nombre).filter((n) => !n.startsWith("display"));
  assert.deepEqual(Object.keys(CLASES_DE_TEXTO).sort(), textos.sort());
  assert.deepEqual(Object.keys(CLASES_DE_RADIO).sort(), familia("radius").map((t) => t.nombre).sort());
  for (const [mapa, prefijo] of [[CLASES_DE_TEXTO, "text"], [CLASES_DE_RADIO, "rounded"]]) for (const [nombre, clase] of Object.entries(mapa)) assert.equal(clase, `${prefijo}-${nombre}`);
});

test("Colores, Alturas e Instalación pintan los valores que leen", async () => {
  const pintar = async (ruta) => renderToStaticMarkup(createElement((await cargarTsx(`app/(docs)/${ruta}/page`)).default));
  const colores = await pintar("fundamentos/colores");
  for (const { nombre } of tokensDeColor()) assert.ok(colores.includes(`background:var(--${nombre})`), nombre);
  assert.ok(colores.includes("background:var(--primary);color:var(--primary-foreground)"));
  const alturas = await pintar("fundamentos/alturas");
  for (const { valor } of [...familia("spacing"), ...familia("radius")]) assert.ok(alturas.includes(valor), valor);
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  assert.ok((await pintar("empezar/instalacion")).includes(`khipu-design-system#v${version}`));
});

test("los comandos y las rutas largas de las plantillas se parten en vez de cortarse en el teléfono", async () => {
  const { PaginaComponente, SIN_CORTE } = await cargarTsx("app/_docs/pagina-componente");
  const html = renderToStaticMarkup(createElement(PaginaComponente, { slug: "button", modulo: "ui/button", codigo: "x" }));
  assert.match(SIN_CORTE, /whitespace-pre-wrap/);
  assert.equal(html.split("whitespace-pre-wrap").length - 1, 2);
});
