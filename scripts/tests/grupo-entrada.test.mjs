import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Campo, Entrada } = await cargarTsx("components/formularios/campo");
const { GrupoEntrada } = await cargarTsx("components/formularios/grupo-entrada");
const { SelectCampo } = await cargarTsx("components/formularios/select-campo");
const { CAMPO, CAMPO_EN_GRUPO, GRUPO_CAMPO } = await cargarTsx("lib/estilos");
const { cn } = await cargarTsx("lib/utils");

const pintar = (el) => renderToStaticMarkup(el);
const grupo = (props, control = h(Entrada, { id: "x" })) => pintar(h(GrupoEntrada, props, control));
const etiqueta = (html, nombre) => html.match(new RegExp(`<${nombre}\\b[^>]*>`))?.[0];
const atributo = (marca, nombre) => marca?.match(new RegExp(` ${nombre}="([^"]*)"`))?.[1];
const clases = (marca) => (atributo(marca, "class") ?? "").replaceAll("&amp;", "&").split(" ");
/** El `<span>` de un adorno cuyo contenido empieza por `texto`. */
const adorno = (html, texto) => html.match(new RegExp(`<span([^>]*)>${texto}`))?.[1];

test("con Campo: el input recibe etiqueta y error, y después el id del adorno", () => {
  const html = pintar(h(Campo, { id: "x", etiqueta: "Sitio", error: "Mal" }, h(GrupoEntrada, { prefijo: "https://" }, h(Entrada, { id: "x" }))));
  const input = etiqueta(html, "input");
  const idPrefijo = atributo(adorno(html, "https://"), "id");
  assert.ok(idPrefijo);
  assert.equal(atributo(input, "aria-invalid"), "true");
  assert.equal(atributo(input, "aria-describedby"), `x-error ${idPrefijo}`);
  assert.match(html, /<label for="x"/);
});

test("adornos: el texto y los números se enlazan; un elemento queda oculto y sin enlace", () => {
  const texto = grupo({ prefijo: "F001-", sufijo: 0 });
  const idPrefijo = atributo(adorno(texto, "F001-"), "id");
  const idSufijo = atributo(adorno(texto, "0<"), "id");
  assert.ok(idPrefijo && idSufijo && idPrefijo !== idSufijo);
  assert.equal(atributo(etiqueta(texto, "input"), "aria-describedby"), `${idPrefijo} ${idSufijo}`);
  assert.doesNotMatch(texto, /aria-hidden="true"/);

  const icono = grupo({ prefijo: h("svg", { "data-icono": "" }) });
  const marca = adorno(icono, "<svg");
  assert.equal(atributo(marca, "aria-hidden"), "true");
  assert.equal(atributo(marca, "id"), undefined);
  assert.equal(atributo(etiqueta(icono, "input"), "aria-describedby"), undefined);
});

test("adornos: no reciben el puntero, así un clic en ellos no se queda fuera del input", () => {
  const html = grupo({ prefijo: "https://", sufijo: ".pe" });
  for (const [texto, borde] of [["https://", "ps-3"], [".pe", "pe-3"]]) {
    const c = clases(adorno(html, texto));
    for (const clase of ["pointer-events-none", "flex", "shrink-0", "items-center", "text-muted-foreground", borde]) assert.ok(c.includes(clase), `${texto}: falta ${clase}`);
  }
});

test("adornos y acciones vacíos no pintan nada", () => {
  for (const vacio of [undefined, null, false, ""]) {
    assert.doesNotMatch(grupo({ prefijo: vacio, sufijo: vacio, accionInicio: vacio, accionFin: vacio }), /<span|<div[^>]*><div/);
  }
});

test("orden: accionInicio, prefijo, control, sufijo, accionFin", () => {
  const html = grupo({ accionInicio: h("b", null, "ini"), prefijo: "pre", sufijo: "suf", accionFin: h("b", null, "fin") });
  const posiciones = [">ini<", ">pre<", "<input", ">suf<", ">fin<"].map((s) => html.indexOf(s));
  assert.ok(posiciones.every((p) => p >= 0), String(posiciones));
  assert.deepEqual(posiciones, [...posiciones].sort((a, b) => a - b));
});

test("receta: la caja pone el borde y el foco; el input va sin ellos y marcado", () => {
  const html = grupo({ className: "max-w-60" }, h(Entrada, { id: "x", invalido: true, mono: true }));
  const raiz = clases(etiqueta(html, "div"));
  // La receta entera y, escritos aquí, los estados que se perderían en silencio si la receta los soltara.
  const estados = [
    "h-control",
    "border-input",
    "focus-within:border-acento-texto",
    "focus-within:ring-3",
    "has-[[data-grupo-control][aria-invalid=true]]:border-destructive",
    // Apiladas: sin ellas, en oscuro el acento del foco gana al rojo del error.
    "focus-within:has-[[data-grupo-control][aria-invalid=true]]:border-destructive",
    "focus-within:has-[[data-grupo-control][aria-invalid=true]]:ring-destructive/20",
    "has-[[data-grupo-control]:disabled]:opacity-60",
  ];
  for (const c of [...GRUPO_CAMPO.split(" "), ...estados, "max-w-60"]) assert.ok(raiz.includes(c), `la raíz no lleva ${c}`);
  const input = etiqueta(html, "input");
  assert.equal(atributo(input, "data-grupo-control"), "");
  assert.equal(atributo(input, "aria-invalid"), "true");
  assert.ok(clases(input).includes("font-mono"));
  assert.deepEqual(clases(input).filter((c) => /^(h-|border|focus:|ring|aria-invalid:)/.test(c)), []);
  assert.ok(CAMPO_EN_GRUPO.split(" ").every((c) => clases(input).includes(c)));
  assert.ok(GRUPO_CAMPO.split(" ").includes("h-control"));
});

test("fuera del grupo, Entrada renderiza el mismo HTML de siempre", () => {
  assert.equal(pintar(h(Entrada, { id: "x" })), pintar(h("input", { className: cn(CAMPO), id: "x" })));
  assert.equal(
    pintar(h(Entrada, { id: "x", invalido: true })),
    pintar(h("input", { "aria-invalid": true, className: cn(CAMPO, "border-destructive focus:border-destructive focus:ring-destructive/20"), id: "x" })),
  );
});

test("un control dentro de una acción no se toma por el principal", () => {
  const html = grupo({ prefijo: "p", accionFin: h(Entrada, { id: "y" }) });
  const [principal, otro] = html.match(/<input[^>]*>/g);
  assert.equal(atributo(principal, "data-grupo-control"), "");
  assert.equal(atributo(otro, "data-grupo-control"), undefined);
  assert.equal(atributo(otro, "aria-describedby"), undefined);
  assert.ok(clases(otro).includes("border-input"));
});

const opciones = [{ value: "a", label: "A" }];
const select = h(SelectCampo, { id: "s", etiqueta: "Código", opciones, valor: "a" });

// El slot da la forma por CSS al hijo directo; el componente no cambia. Un envoltorio hace de portal: el contexto lo atravesaba (H1).
const disparador = (html) => etiqueta(html, "button");

test("SelectCampo lejos del slot (como en un diálogo abierto desde la acción) es el mismo que suelto", () => {
  const suelto = disparador(pintar(select));
  assert.equal(atributo(suelto, "data-size"), "campo");
  assert.equal(disparador(grupo({ accionFin: h("div", null, select) })), suelto);
});

test("SelectCampo hijo directo de la acción: mismo disparador y el slot lo compacta", () => {
  const html = grupo({ accionFin: select });
  assert.equal(disparador(html), disparador(pintar(select)));
  const slot = html.match(/<div([^>]*)><button/)[1];
  // Sin las dos variantes, el borde transparente tapa el del foco (H4) o el del error.
  for (const c of ["h-7", "w-auto", "not-focus-visible:not-aria-invalid:border-transparent", "bg-transparent"]) {
    assert.ok(clases(slot).includes(`*:data-[slot=select-trigger]:${c}`), `el slot no lleva ${c}`);
  }
  for (const c of ["border-transparent", "not-focus-visible:border-transparent"]) {
    assert.ok(!clases(slot).includes(`*:data-[slot=select-trigger]:${c}`), `el slot no puede llevar ${c}`);
  }
  assert.equal(atributo(disparador(html), "data-slot"), "select-trigger", "el selector del slot apunta a este atributo");
});

test("el error del Campo no llega al SelectCampo de una acción (tiene otro id)", () => {
  const html = pintar(h(Campo, { id: "x", etiqueta: "Teléfono", error: "Mal" }, h(GrupoEntrada, { accionInicio: select }, h(Entrada, { id: "x" }))));
  assert.equal(atributo(etiqueta(html, "button"), "aria-invalid"), undefined);
  assert.equal(atributo(etiqueta(html, "button"), "aria-describedby"), undefined);
});

test("check:alturas falla si GRUPO_CAMPO pierde h-control", () => {
  const raiz = join(import.meta.dirname, "..", "..");
  const correr = (estilos) => {
    const tmp = mkdtempSync(join(tmpdir(), "alturas-grupo-"));
    try {
      for (const d of ["scripts", "cli", "src/lib"]) mkdirSync(join(tmp, d), { recursive: true });
      cpSync(join(raiz, "scripts/verificar-alturas.mjs"), join(tmp, "scripts/verificar-alturas.mjs"));
      cpSync(join(raiz, "cli/reglas.mjs"), join(tmp, "cli/reglas.mjs"));
      writeFileSync(join(tmp, "src/lib/estilos.ts"), estilos);
      return spawnSync(process.execPath, [join(tmp, "scripts/verificar-alturas.mjs")], { encoding: "utf8" });
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  };
  const real = readFileSync(join(raiz, "src/lib/estilos.ts"), "utf8");
  assert.equal(correr(real).status, 0);
  const roto = correr(real.replace('"flex h-control w-full', '"flex h-9 w-full'));
  assert.equal(roto.status, 1);
  assert.match(roto.stderr, /GRUPO_CAMPO/);
});
