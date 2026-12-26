// El sitio de documentación de la demo (#321): el catálogo, qué entradas están activas y la plantilla de las páginas.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { cargarTsx } from "./cargar-tsx.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const APP = join(RAIZ, "src/app");
const { CATALOGO, ENTRADAS, buscarEntrada } = await cargarTsx("app/_docs/catalogo");
const { rutasPublicadas } = await cargarTsx("app/_docs/paginas");
const { escucharAtajoBuscador, DIALOGO_ABIERTO } = await cargarTsx("app/_docs/atajo");
const { anclaDeSeccion, comandoAdd, NOMBRES_AMBIGUOS } = await cargarTsx("app/_docs/referencias");
const { PaginaComponente, Variante } = await cargarTsx("app/_docs/pagina-componente");
const { default: IntroduccionPage } = await cargarTsx("app/(docs)/page");

const fuentes = readdirSync(APP, { recursive: true }).filter((f) => f.endsWith(".tsx")).map((f) => join(APP, f));
/** Las rutas que tienen `page.tsx`, sin los grupos de rutas. */
const paginas = fuentes
  .filter((f) => f.endsWith(`${sep}page.tsx`) || f === join(APP, "page.tsx"))
  .map((f) => `/${relative(APP, dirname(f)).split(sep).filter((s) => s && !/^\(.*\)$/.test(s)).join("/")}`);

test("el catálogo tiene los grupos de la épica en orden, con sus 103 entradas", () => {
  assert.deepEqual(
    CATALOGO.map((g) => [g.titulo, g.entradas.length]),
    [["Empezar", 3], ["Fundamentos", 5], ["Botones y acciones", 11], ["Formularios", 17], ["Fechas y números", 8], ["Datos", 9], ["Feedback", 10], ["Superposiciones", 11], ["Navegación", 7], ["Contenido", 12], ["App shell", 9], ["Ejemplos", 1]],
  );
});

test("cada slug y cada ruta del catálogo son únicos", () => {
  for (const clave of ["slug", "href"]) {
    const valores = ENTRADAS.map((e) => e[clave]);
    assert.deepEqual(valores.filter((v, i) => valores.indexOf(v) !== i), [], clave);
  }
});

test("las entradas activas son justo las que tienen página", () => {
  const publicadas = rutasPublicadas();
  assert.deepEqual(publicadas, ENTRADAS.map((e) => e.href).filter((href) => paginas.includes(href)));
  for (const href of ["/", "/ejemplos/facturacion"]) assert.ok(publicadas.includes(href), href);
});

test("ninguna página de componente, fundamento o «Empezar» queda fuera del catálogo (un slug mal escrito la dejaría «pronto»)", () => {
  const huerfanas = paginas.filter((p) => /^\/(componentes|fundamentos|empezar)\//.test(p) && !ENTRADAS.some((e) => e.href === p));
  assert.deepEqual(huerfanas, []);
});

test("la Introducción enlaza las entradas con página y deshabilita las demás con «próximamente»", () => {
  const html = renderToStaticMarkup(createElement(IntroduccionPage));
  assert.match(html, /<a [^>]*href="\/ejemplos\/facturacion">Panel de facturación<\/a>/);
  assert.match(html, /<a [^>]*href="\/empezar\/instalacion">instalación<\/a>/);
  assert.match(html, /<a [^>]*href="\/componentes\/button">Button<\/a>/);
  // La galería de una sola página se retiró (#325): nada del sitio enlaza a ella.
  assert.deepEqual(fuentes.filter((f) => /["'`]\/galeria\b/.test(readFileSync(f, "utf8"))), []);
  const publicadas = rutasPublicadas();
  for (const e of ENTRADAS) {
    if (publicadas.includes(e.href)) assert.ok(html.includes(`href="${e.href}"`), e.href);
    else {
      assert.ok(!html.includes(`href="${e.href}"`), e.href);
      assert.ok(html.includes(`title="${e.titulo}: próximamente"`), e.titulo);
    }
  }
});

test("PaginaComponente presenta título, propósito, importación, comando, variantes, código y su sección de diseño", () => {
  const pagina = (props) =>
    renderToStaticMarkup(createElement(PaginaComponente, { slug: "button", modulo: "ui/button", codigo: "codigo-de-muestra", ...props }, createElement(Variante, { titulo: "Tamaños" }, "contenido")));
  const html = pagina({ seccion: "9. Botones" });
  const { entrada } = buscarEntrada("button");
  for (const texto of [entrada.titulo, entrada.descripcion, "khipu-design-system/ui/button", "add button", "Tamaños", "contenido", "codigo-de-muestra"]) assert.ok(html.includes(texto), texto);
  assert.match(html, /<h1[^>]*>Button<\/h1>/);
  assert.match(html, /design-system\.md#9-botones"/);
  assert.doesNotMatch(pagina({}), /design-system\.md/);
  // Los acentos graves del título son de Markdown: no se leen en el enlace, y el ancla no cambia.
  assert.match(pagina({ seccion: "Tarjeta enlace (`patrones/tarjeta-enlace`)" }), /design-system\.md#tarjeta-enlace-patronestarjeta-enlace"[^>]*>Tarjeta enlace \(patrones\/tarjeta-enlace\)<\/a>/);
  assert.throws(() => pagina({ slug: "no-existe" }), /no-existe/);
});

test("el comando pide la clave completa de los nombres que el registro tiene repetidos", () => {
  const registro = JSON.parse(readFileSync(join(RAIZ, "registry/registry.json"), "utf8"));
  const cuenta = new Map();
  for (const clave of Object.keys(registro.items)) cuenta.set(clave.split("/").at(-1), (cuenta.get(clave.split("/").at(-1)) ?? 0) + 1);
  assert.deepEqual([...cuenta].filter(([, n]) => n > 1).map(([nombre]) => nombre).sort(), [...NOMBRES_AMBIGUOS].sort());
  assert.match(comandoAdd(["formularios/calendario", "ui/button"]), / add components\/formularios\/calendario button$/);
});

/** Los textos de los atributos `modulo` y `seccion` de cada `<PaginaComponente>`: `"x"`, `{"x"}` o `{["x", "y"]}`. */
function atributosDePagina(codigo) {
  const fuente = ts.createSourceFile("x.tsx", codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const hallados = { modulo: [], seccion: [] };
  const textos = (nodo) => {
    if (nodo && ts.isJsxExpression(nodo)) return textos(nodo.expression);
    if (nodo && ts.isArrayLiteralExpression(nodo)) return nodo.elements.flatMap(textos);
    if (nodo && (ts.isStringLiteral(nodo) || ts.isNoSubstitutionTemplateLiteral(nodo))) return [nodo.text];
    // Un valor calculado no se puede comprobar aquí: que falle, y se escriba literal.
    return [`<no literal: ${nodo?.getText() ?? "sin valor"}>`];
  };
  const recorrer = (nodo) => {
    if ((ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)) && nodo.tagName.getText() === "PaginaComponente") {
      for (const atributo of nodo.attributes.properties) {
        const nombre = atributo.name?.getText();
        if (nombre === "modulo" || nombre === "seccion") hallados[nombre].push(...textos(atributo.initializer));
      }
    }
    ts.forEachChild(nodo, recorrer);
  };
  recorrer(fuente);
  return hallados;
}

test("atributosDePagina lee las tres formas de escribir `modulo` y `seccion`", () => {
  assert.deepEqual(atributosDePagina(`<PaginaComponente modulo="a" seccion={"s"}>x</PaginaComponente>`), { modulo: ["a"], seccion: ["s"] });
  assert.deepEqual(atributosDePagina(`<PaginaComponente modulo={["ui/a", \`ui/b\`]} />`).modulo, ["ui/a", "ui/b"]);
  assert.deepEqual(atributosDePagina(`<PaginaComponente modulo={MODULOS} />`).modulo, ["<no literal: MODULOS>"]);
});

test("cada `seccion` de una página es un título de docs/design-system.md, y cada `modulo` un archivo de src/components", () => {
  const titulos = [...readFileSync(join(RAIZ, "docs/design-system.md"), "utf8").matchAll(/^#{2,4} (.+)$/gm)].map((m) => m[1].trim());
  assert.ok(titulos.includes("9. Botones"));
  assert.equal(anclaDeSeccion("Indicador superpuesto y estado del avatar (`ui/indicador-badge`, `ui/avatar`)"), "indicador-superpuesto-y-estado-del-avatar-uiindicador-badge-uiavatar");
  for (const archivo of fuentes) {
    const { modulo, seccion } = atributosDePagina(readFileSync(archivo, "utf8"));
    for (const s of seccion) assert.ok(titulos.includes(s), `${relative(RAIZ, archivo)}: «${s}»`);
    for (const m of modulo) assert.ok([".tsx", ".ts"].some((ext) => existsSync(join(RAIZ, "src/components", m + ext))), `${relative(RAIZ, archivo)}: ${m}`);
  }
});

test("⌘K abre y cierra el buscador, no lo apila sobre otro diálogo y no deja que el atajo siga", () => {
  let oyente, opciones, hayDialogo = false, abierto = false;
  const ventana = { addEventListener: (_, f, o) => ((oyente = f), (opciones = o)), removeEventListener: (_, f) => f === oyente && (oyente = undefined) };
  const documento = { querySelector: (selector) => (assert.equal(selector, DIALOGO_ABIERTO), hayDialogo ? {} : null) };
  const dejar = escucharAtajoBuscador(ventana, documento, (siguiente) => (abierto = siguiente(abierto)));
  assert.deepEqual(opciones, { capture: true });
  const pulsar = (extra) => {
    const hecho = [];
    oyente({ key: "k", metaKey: true, ctrlKey: false, preventDefault: () => hecho.push("prevenido"), stopPropagation: () => hecho.push("detenido"), ...extra });
    return hecho;
  };
  assert.deepEqual(pulsar(), ["prevenido", "detenido"]);
  assert.equal(abierto, true);
  hayDialogo = true; // el propio buscador abierto también es un diálogo: se cierra igual
  pulsar({ metaKey: false, ctrlKey: true, key: "K" });
  assert.equal(abierto, false);
  assert.deepEqual(pulsar(), ["prevenido", "detenido"]);
  assert.equal(abierto, false, "con otro diálogo abierto no se abre");
  hayDialogo = false;
  assert.deepEqual(pulsar({ metaKey: false }), []);
  assert.deepEqual(pulsar({ key: "j" }), []);
  assert.equal(abierto, false);
  // Los dos tipos de diálogo, y solo los abiertos (un aviso no lleva `data-open`).
  for (const parte of ["[role=dialog][data-open]", "[role=alertdialog][data-open]"]) assert.ok(DIALOGO_ABIERTO.includes(parte), parte);
  dejar();
  assert.equal(oyente, undefined);
});
