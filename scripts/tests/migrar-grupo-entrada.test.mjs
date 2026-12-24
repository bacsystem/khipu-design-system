import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #177: los cuatro controles que montaban su propio grupo usan `GrupoEntrada`, sin cambiar su API.
const { Buscador } = await cargarTsx("components/formularios/buscador");
const { Contrasena } = await cargarTsx("components/formularios/contrasena");
const { EntradaDecimal } = await cargarTsx("components/formularios/entrada-decimal");
const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");
const { GRUPO_CAMPO, CAMPO_EN_GRUPO } = await cargarTsx("lib/estilos");

const nada = () => {};
const pintar = (C, props) => renderToStaticMarkup(h(C, { id: "x", onCambio: nada, ...props }));
const clases = (etiqueta) => etiqueta.match(/ class="([^"]*)"/)[1].replaceAll("&amp;", "&").split(" ");
const input = (html) => html.match(/<input[^>]*>/)[0];
/** La `div` que hace de caja: la que lleva todas las clases de `GRUPO_CAMPO`. */
const cajas = (html) => (html.match(/<div[^>]*>/g) ?? []).filter((d) => / class=/.test(d) && GRUPO_CAMPO.split(" ").every((c) => clases(d).includes(c)));

const CONTROLES = {
  EntradaMonto: [EntradaMonto, { valor: 1, moneda: "PEN" }],
  EntradaDecimal: [EntradaDecimal, { valor: 1, sufijo: "%" }],
  Contrasena: [Contrasena, { valor: "" }],
  Buscador: [Buscador, { valor: "a", variante: "campo" }],
};

// Las clases de `CAMPO_EN_GRUPO` que cada control puede afinar (el relleno lateral) se comprueban aparte.
const BASE_EN_GRUPO = CAMPO_EN_GRUPO.split(" ").filter((c) => c !== "px-3");
// `Buscador` conserva su placeholder atenuado, que sustituye al del grupo.
const PROPIAS = { Buscador: ["placeholder:text-texto-terciario"] };

for (const [nombre, [C, props]] of Object.entries(CONTROLES)) {
  test(`${nombre}: su caja es la de GrupoEntrada y el input no dibuja otra`, () => {
    const html = pintar(C, props);
    assert.equal(cajas(html).length, 1);
    const i = input(html);
    assert.match(i, / data-grupo-control=""/);
    for (const c of BASE_EN_GRUPO.filter((x) => !PROPIAS[nombre]?.includes(x))) assert.ok(clases(i).includes(c), `falta ${c}`);
    for (const c of ["h-control", "border", "border-input", "bg-card", "focus:ring-3"]) {
      assert.ok(!clases(i).includes(c), `el input no puede llevar ${c}`);
    }
    assert.ok(!html.includes(" absolute "), "sin adornos posicionados a mano");
  });
}

for (const [nombre, [C, props]] of Object.entries(CONTROLES).filter(([n]) => n !== "Buscador")) {
  test(`${nombre}: className va a la raíz en rejilla, no a la caja ni al input`, () => {
    const html = pintar(C, { ...props, className: "mt-4" });
    const raiz = html.match(/^<div[^>]*>/)[0];
    assert.ok(["grid", "gap-1.5", "mt-4"].every((c) => clases(raiz).includes(c)), raiz);
    assert.ok(!clases(cajas(html)[0]).includes("mt-4"));
    assert.ok(!clases(input(html)).includes("mt-4"));
  });
}

test("Buscador campo: className y las demás props van al input, no a la caja", () => {
  const html = pintar(Buscador, { valor: "", variante: "campo", className: "font-mono", name: "q" });
  assert.ok(clases(input(html)).includes("font-mono"));
  assert.match(input(html), / name="q"/);
  assert.ok(!clases(cajas(html)[0]).includes("font-mono"));
});

test("Buscador campo: nombre accesible, icono decorativo y botón de limpiar solo con texto", () => {
  const con = pintar(Buscador, { valor: "a", variante: "campo", etiqueta: "Buscar clientes" });
  assert.match(input(con), / aria-label="Buscar clientes"/);
  assert.match(input(con), / type="search"/);
  assert.match(con, /<span aria-hidden="true"[^>]*><svg/);
  assert.match(con, /<button[^>]*aria-label="Limpiar búsqueda"/);
  assert.ok(clases(input(con)).includes("[&::-webkit-search-cancel-button]:hidden"));
  assert.doesNotMatch(pintar(Buscador, { valor: "", variante: "campo" }), /<button/);
});

test("Buscador filtro: el HTML es el de antes de la migración, más el foco de `CONTROL_FILTRO` (#270)", () => {
  assert.equal(
    pintar(Buscador, { valor: "ACME" }),
    '<div class="relative flex h-fit items-center"><svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 256 256" class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground/70"><path d="M232.49,215.51,185,168a92.12,92.12,0,1,0-17,17l47.53,47.54a12,12,0,0,0,17-17ZM44,112a68,68,0,1,1,68,68A68.07,68.07,0,0,1,44,112Z"></path></svg><input id="x" type="search" placeholder="Buscar…" class="h-control rounded-full border border-border bg-card font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring w-full pr-8 pl-8 text-campo md:text-control placeholder:text-muted-foreground/70 [&amp;::-webkit-search-cancel-button]:hidden" value="ACME"/><button type="button" aria-label="Limpiar búsqueda" class="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1 text-muted-foreground/70 transition-colors hover:bg-secondary hover:text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"><svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 256 256" class="size-3.5"><path d="M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z"></path></svg></button></div>',
  );
});

test("EntradaMonto: la moneda sigue a la vista del lector de pantalla, con selector y sin él", () => {
  const sin = pintar(EntradaMonto, { valor: 1, moneda: "USD", monedas: ["USD"] });
  assert.match(sin, />USD<\/span>/);
  assert.doesNotMatch(sin.slice(sin.indexOf("<input")), /aria-hidden/);
  const con = pintar(EntradaMonto, { valor: 1, onMoneda: nada });
  assert.match(con, /<select aria-label="Moneda"/);
  assert.doesNotMatch(con.slice(con.indexOf("<input")), /aria-hidden/);
});

test("EntradaDecimal: el input se describe con el sufijo y sin sufijo no deja hueco", () => {
  const html = pintar(EntradaDecimal, { valor: 1, sufijo: "%" });
  assert.match(input(html), / aria-describedby="x-sufijo"/);
  assert.match(html, /<span id="x-sufijo"[^>]*>%<\/span>/);
  const sin = pintar(EntradaDecimal, { valor: 1 });
  assert.ok(!clases(input(sin)).includes("pe-0"));
  assert.ok(clases(input(sin)).includes("px-3"));
});

// `r.marcado` es un booleano: con `invalido={false}` explícito el error del `Campo` no puede volver a marcar el campo.
const { Campo } = await cargarTsx("components/formularios/campo");
for (const [nombre, [C, props]] of Object.entries(CONTROLES).filter(([n]) => n !== "Buscador")) {
  test(`${nombre}: en un Campo con error marca el input; invalido={false} manda`, () => {
    const enCampo = (p) => input(renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "E", error: "Mal" }, h(C, { id: "x", onCambio: nada, ...props, ...p }))));
    assert.match(enCampo({}), / aria-invalid="true"/);
    assert.doesNotMatch(enCampo({ invalido: false }), / aria-invalid=/);
  });
}
