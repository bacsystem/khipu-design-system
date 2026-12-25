import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #103: `Campo` enlaza su error o su ayuda con el control (aria-invalid, aria-describedby) por contexto.
const { Campo, Entrada, AreaTexto } = await cargarTsx("components/formularios/campo");
const { resolverAtributosCampo, unirIds, useAtributosCampo } = await cargarTsx("components/formularios/campo-contexto");
const { SelectCampo } = await cargarTsx("components/formularios/select-campo");
const { EntradaFecha } = await cargarTsx("components/formularios/entrada-fecha");
const { Contrasena } = await cargarTsx("components/formularios/contrasena");
const { Combobox } = await cargarTsx("components/formularios/combobox");
const { Casilla } = await cargarTsx("components/formularios/casilla");
const { EntradaDecimal } = await cargarTsx("components/formularios/entrada-decimal");
const { GrupoEntrada } = await cargarTsx("components/formularios/grupo-entrada");
const { Buscador } = await cargarTsx("components/formularios/buscador");

const { Autocomplete } = await cargarTsx("components/formularios/autocomplete");
const { StepperNumerico } = await cargarTsx("components/formularios/stepper-numerico");
const { Deslizador } = await cargarTsx("components/formularios/deslizador");
const { ZonaArchivos } = await cargarTsx("components/formularios/zona-archivos");
const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
const { EntradaMes } = await cargarTsx("components/formularios/entrada-mes");
const { Interruptor } = await cargarTsx("components/formularios/casilla");
const { GrupoOpciones } = await cargarTsx("components/formularios/opciones");

const opciones = [{ value: "a", label: "A" }];
// Cada control con el `id` y las props que pida el caso; todos reciben `x` como id.
const CONTROLES = {
  Entrada: (p) => h(Entrada, { id: "x", ...p }),
  EntradaEnGrupo: (p) => h(GrupoEntrada, null, h(Entrada, { id: "x", ...p })),
  AreaTexto: (p) => h(AreaTexto, { id: "x", ...p }),
  SelectCampo: (p) => h(SelectCampo, { id: "x", opciones, valor: "a", ...p }),
  EntradaFecha: (p) => h(EntradaFecha, { id: "x", ...p }),
  Contrasena: (p) => h(Contrasena, { id: "x", valor: "", onCambio() {}, ...p }),
  BuscadorCampo: (p) => h(Buscador, { id: "x", variante: "campo", valor: "", onCambio() {}, ...p }),
  Combobox: (p) => h(Combobox, { id: "x", items: opciones, ...p }),
  SelectCampoMultiple: (p) => h(SelectCampo, { id: "x", opciones, multiple: true, valor: ["a"], ...p }),
  ComboboxMultiple: (p) => h(Combobox, { id: "x", items: opciones, multiple: true, valor: ["a"], ...p }),
  Casilla: (p) => h(Casilla, { id: "x", etiqueta: "Acepto", ...p }),
  Autocomplete: (p) => h(Autocomplete, { id: "x", items: ["A"], ...p }),
  StepperNumerico: (p) => h(StepperNumerico, { id: "x", valor: 1, onCambio() {}, ...p }),
  Deslizador: (p) => h(Deslizador, { id: "x", etiqueta: "Monto", valor: 1, onCambio() {}, ...p }),
  Interruptor: (p) => h(Interruptor, { id: "x", etiqueta: "Activo", ...p }),
  GrupoOpciones: (p) => h(GrupoOpciones, { id: "x", nombre: "n", opciones: [{ valor: "a", etiqueta: "A" }], ...p }),
  ZonaArchivos: (p) => h(ZonaArchivos, { id: "x", archivo: null, onCambio() {}, ...p }),
  EntradaRangoFechas: (p) => h(EntradaRangoFechas, { id: "x", valor: {}, onCambio() {}, ...p }),
  BuscadorFiltro: (p) => h(Buscador, { id: "x", valor: "", onCambio() {}, ...p }),
  EntradaMes: (p) => h(EntradaMes, { id: "x", ...p }),
  EntradaDecimal: (p) => h(EntradaDecimal, { id: "x", valor: null, onCambio() {}, ...p }),
};

const enCampo = (control, propsCampo) => renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "Etiqueta", ...propsCampo }, control));
const describedby = (html) => html.match(/aria-describedby="([^"]*)"/)?.[1];
const invalido = (html) => html.match(/aria-invalid="([^"]*)"/)?.[1];

for (const [nombre, control] of Object.entries(CONTROLES)) {
  test(`${nombre}: con error, aria-invalid y aria-describedby apuntan al error`, () => {
    const html = enCampo(control({}), { error: "Mal" });
    assert.equal(invalido(html), "true");
    assert.equal(describedby(html), "x-error");
    assert.match(html, /<p id="x-error" role="alert"/, "el id apunta a un elemento que existe");
  });

  test(`${nombre}: con solo ayuda, aria-describedby apunta a la ayuda y no hay aria-invalid`, () => {
    const html = enCampo(control({}), { ayuda: "Pista" });
    assert.equal(describedby(html), "x-ayuda");
    assert.equal(invalido(html), undefined);
    assert.match(html, /<p id="x-ayuda"/);
  });

  test(`${nombre}: sin error ni ayuda no añade atributos, y fuera de un Campo todo queda como estaba`, () => {
    assert.equal(describedby(enCampo(control({}), {})), undefined);
    assert.equal(invalido(enCampo(control({}), {})), undefined);
    assert.equal(describedby(renderToStaticMarkup(control({}))), undefined);
    assert.equal(invalido(renderToStaticMarkup(control({}))), undefined);
  });

  test(`${nombre}: lo que recibe por props gana (invalido) y los ids de describidoPor se suman sin repetirse`, () => {
    assert.equal(describedby(enCampo(control({ describidoPor: "otro" }), { error: "Mal" })), "otro x-error");
    assert.equal(describedby(enCampo(control({ describidoPor: "otro x-error" }), { error: "Mal" })), "otro x-error", "sin repetir");
    const sinError = enCampo(control({ invalido: false }), { error: "Mal" });
    assert.equal(invalido(sinError), undefined, "invalido={false} explícito manda sobre el error del Campo");
    assert.equal(describedby(sinError), "x-error", "el id del mensaje sigue enlazado");
    const propio = renderToStaticMarkup(control({ invalido: true, describidoPor: "otro" }));
    assert.equal(invalido(propio), "true");
    assert.equal(describedby(propio), "otro");
  });

  test(`${nombre}: un Campo con otro id no toca a este control`, () => {
    const html = renderToStaticMarkup(h(Campo, { id: "otro", etiqueta: "E", error: "Mal" }, control({})));
    assert.equal(invalido(html), undefined);
    assert.equal(describedby(html), undefined);
  });
}

test("Entrada y AreaTexto: aria-describedby y aria-invalid nativos también se suman y mandan", () => {
  const html = enCampo(h(Entrada, { id: "x", "aria-describedby": "nota" }), { error: "Mal" });
  assert.equal(describedby(html), "nota x-error");
  const forzado = enCampo(h(AreaTexto, { id: "x", "aria-invalid": false }), { error: "Mal" });
  assert.equal(invalido(forzado), undefined);
  assert.match(enCampo(h(Entrada, { id: "x" }), { error: "Mal" }), /border-destructive/, "el borde rojo sigue al error del Campo");
});

test("EntradaDecimal: el id del sufijo se suma a los del Campo y a describidoPor", () => {
  const html = enCampo(h(EntradaDecimal, { id: "x", valor: null, onCambio() {}, sufijo: "%", describidoPor: "a", "aria-describedby": "b" }), { error: "Mal" });
  assert.equal(describedby(html), "a b x-error x-sufijo");
});

test("un Campo con más de un hijo solo enlaza al control cuyo id es el de la etiqueta", () => {
  const html = renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "E", error: "Mal" }, h("div", null, h(Entrada, { id: "x" }), h(Entrada, { id: "y" }))));
  assert.equal(html.match(/aria-invalid="true"/g).length, 1);
  assert.doesNotMatch(html.match(/<input[^>]*id="y"[^>]*>/)[0], /aria-(invalid|describedby)=/, "el otro control queda intacto");
  assert.equal(html.match(/aria-describedby="x-error"/g).length, 1);
});

test("resolverAtributosCampo y unirIds: reglas puras", () => {
  const campo = { id: "x", invalido: true, describidoPor: "x-error" };
  assert.deepEqual(resolverAtributosCampo(null, { id: "x" }), { invalido: false, "aria-invalid": undefined, "aria-describedby": undefined });
  assert.deepEqual(resolverAtributosCampo(campo, { id: "x" }), { invalido: true, "aria-invalid": true, "aria-describedby": "x-error" });
  assert.deepEqual(resolverAtributosCampo(campo, {}), { invalido: false, "aria-invalid": undefined, "aria-describedby": undefined }, "sin id no se enlaza");
  assert.equal(unirIds("a b", undefined, "b  c", ""), "a b c");
  assert.equal(unirIds(undefined, ""), undefined);
  assert.equal(typeof useAtributosCampo, "function");
});

test("Campo sigue sin \"use client\" (se usa desde Server Components) y el proveedor vive en un archivo cliente aparte", () => {
  const leer = (r) => readFileSync(new URL(`../../src/components/formularios/${r}`, import.meta.url), "utf8");
  assert.doesNotMatch(leer("campo.tsx"), /["']use client["']/);
  assert.doesNotMatch(leer("campo.tsx"), /\buse(State|Context|Effect|Id)\b/);
  assert.match(leer("campo-contexto.tsx"), /^"use client";/);
  assert.match(leer("entrada.tsx"), /^"use client";/);
});

test("la CLI: `add campo` arrastra el contexto y la Entrada", () => {
  const raiz = join(import.meta.dirname, "..", "..");
  const destino = mkdtempSync(join(tmpdir(), "khipu-campo-"));
  try {
    execFileSync("node", [join(raiz, "scripts/build-registry.mjs")], { cwd: raiz, stdio: "pipe" }); // registry/ no está en git: puede estar desactualizado
    execFileSync("node", [join(raiz, "cli/khipu.mjs"), "add", "campo"], { cwd: destino, stdio: "pipe" });
    for (const f of ["campo", "campo-contexto", "entrada"]) assert.ok(existsSync(join(destino, `src/components/formularios/${f}.tsx`)), `falta ${f}.tsx`);
  } finally {
    rmSync(destino, { recursive: true, force: true });
  }
});

test("Entrada y AreaTexto: aria-invalid=\"grammar\" y \"spelling\" nativos se conservan tal cual, con o sin Campo", () => {
  for (const valor of ["grammar", "spelling"]) {
    for (const C of [Entrada, AreaTexto]) {
      assert.equal(invalido(renderToStaticMarkup(h(C, { id: "x", "aria-invalid": valor }))), valor);
      assert.equal(invalido(enCampo(h(C, { id: "x", "aria-invalid": valor }), { error: "Mal" })), valor);
    }
  }
});

// #139 y #228: lo que no cabe en una fila de la matriz.
const elementos = (html, patron) => (html.match(new RegExp(`<${patron}[^>]*>`, "g")) ?? []).map((e) => [invalido(e), describedby(e)]);
const nombradoPor = (etiqueta) => etiqueta.match(/aria-labelledby="([^"]*)"/)?.[1];
const manijas = (html) => html.match(/<input[^>]*type="range"[^>]*>/g);

test("Deslizador de rango: las dos manijas reciben el error", () => {
  const html = enCampo(h(Deslizador, { id: "x", etiqueta: "Monto", valor: [1, 2], onCambio() {} }), { error: "Mal" });
  assert.deepEqual(elementos(html, "input"), [["true", "x-error"], ["true", "x-error"]]);
});

test("Deslizador sin etiqueta propia: lo nombra la etiqueta del Campo, y en un rango con su extremo", () => {
  const uno = enCampo(h(Deslizador, { id: "x", valor: 1, onCambio() {} }), {});
  assert.match(uno, /<label for="x" id="x-etiqueta"/);
  assert.match(uno, /<div[^>]* id="x"/, "el for apunta a un elemento que existe");
  assert.equal(nombradoPor(manijas(uno)[0]), "x-etiqueta");
  assert.equal(nombradoPor(uno.match(/<div[^>]*role="group"[^>]*>/)[0]), undefined, "con un valor, el grupo no repite el nombre");
  const dos = enCampo(h(Deslizador, { id: "x", valor: [1, 2], onCambio() {} }), {});
  assert.deepEqual(manijas(dos).map(nombradoPor), ["x-etiqueta x-extremo-0", "x-etiqueta x-extremo-1"]);
  assert.equal(nombradoPor(dos.match(/<div[^>]*role="group"[^>]*>/)[0]), "x-etiqueta");
  assert.match(dos, /<span id="x-extremo-0" hidden="">mínimo<\/span><span id="x-extremo-1" hidden="">máximo<\/span>/);
});

test("Deslizador con etiqueta propia: manda ella", () => {
  const html = enCampo(h(Deslizador, { id: "x", etiqueta: "Monto", valor: 1, onCambio() {} }), {});
  assert.match(manijas(html)[0], /aria-label="Monto"/);
});

test("GrupoOpciones y EntradaRangoFechas: la etiqueta del Campo nombra el grupo", () => {
  for (const nombre of ["GrupoOpciones", "EntradaRangoFechas"]) {
    const html = enCampo(CONTROLES[nombre]({}), {});
    const grupo = html.match(/<div[^>]*role="(radio)?group"[^>]*>/)[0];
    assert.match(grupo, / id="x"/, nombre);
    assert.equal(nombradoPor(grupo), "x-etiqueta", nombre);
  }
  assert.doesNotMatch(renderToStaticMarkup(CONTROLES.EntradaRangoFechas({})), /role="group"| id="x"/);
});

test("ZonaArchivos con archivo: el botón de quitar se describe con el mensaje", () => {
  const html = enCampo(h(ZonaArchivos, { id: "x", archivo: { name: "a.csv", size: 1 }, onCambio() {} }), { error: "Mal" });
  assert.deepEqual(elementos(html, "button"), [[undefined, "x-error"]]);
  assert.match(html, /<div class="[^"]*border-destructive/);
});

test("EntradaRangoFechas: las dos fechas reciben el error; con otro id, ninguna", () => {
  const rango = CONTROLES.EntradaRangoFechas({});
  const marcadas = (html) => elementos(html, "button").filter(([i, d]) => i || d);
  assert.deepEqual(marcadas(enCampo(rango, { error: "Mal" })), [["true", "x-error"], ["true", "x-error"]]);
  assert.deepEqual(marcadas(renderToStaticMarkup(h(Campo, { id: "otro", etiqueta: "E", error: "Mal" }, rango))), []);
});

test("Buscador filtro: el borde rojo y los atributos nativos se suman como en Entrada", () => {
  const input = (p, campo) => enCampo(h(Buscador, { id: "x", valor: "", onCambio() {}, ...p }), campo).match(/<input[^>]*>/)[0];
  assert.match(input({}, { error: "Mal" }), / class="[^"]*border-destructive/);
  assert.doesNotMatch(input({}, {}), /border-destructive/);
  assert.equal(describedby(input({ "aria-describedby": "nota" }, { error: "Mal" })), "nota x-error");
  assert.equal(invalido(input({ "aria-invalid": false }, { error: "Mal" })), "false");
});

test("con error se ve en rojo lo que no es un input con la receta CAMPO", () => {
  for (const nombre of ["StepperNumerico", "Deslizador", "Interruptor", "GrupoOpciones", "ZonaArchivos"]) {
    // Sin el `<p>` del error, que ya es `text-destructive`: el rojo tiene que ser del control.
    const control = enCampo(CONTROLES[nombre]({}), { error: "Mal" }).replace(/<p id="x-error"[^>]*>.*?<\/p>/, "");
    assert.match(control, /destructive/, nombre);
  }
});
