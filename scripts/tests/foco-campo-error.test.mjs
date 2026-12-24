import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

// #197: en claro el error ganaba al foco y en oscuro el foco borraba el rojo. Contrato del architect en el issue.
const estilos = await cargarTsx("lib/estilos");
const { Combobox } = await cargarTsx("components/formularios/combobox");

const contorno = (variante) => ["outline-2", "outline-solid", "outline-offset-2", "outline-ring"].map((c) => `${variante}:${c}`);
const rojoOscuro = (foco) => [`dark:aria-invalid:${foco}:border-destructive`, `dark:aria-invalid:${foco}:ring-destructive/15`];
const exige = (clases, esperadas) => {
  for (const c of esperadas) assert.ok(clases.includes(c), `falta ${c}`);
};

test("FOCO_ERROR_CAMPO: contorno separado, con outline-solid (CAMPO trae outline-none)", () => {
  assert.equal(estilos.FOCO_ERROR_CAMPO, contorno("aria-invalid:focus-visible").join(" "));
});

for (const [nombre, foco] of [["CAMPO", "focus"], ["SELECT_NATIVO", "focus"], ["ERROR_CAMPO", "focus-visible"]]) {
  test(`${nombre}: con error, contorno de foco y el rojo se mantiene en oscuro`, () => {
    exige(estilos[nombre].split(" "), [...contorno("aria-invalid:focus-visible"), ...rojoOscuro(foco)]);
  });
}

test("GRUPO_CAMPO: contorno solo con el foco en el control con error, y el anillo no cambia", () => {
  const c = estilos.GRUPO_CAMPO.split(" ");
  exige(c, [...contorno("has-[[data-grupo-control][aria-invalid=true]:focus-visible]"), "focus-within:has-[[data-grupo-control][aria-invalid=true]]:ring-destructive/15"]);
  assert.ok(!estilos.GRUPO_CAMPO.includes("ring-destructive/20"));
});

test("Combobox multiple: su caja lleva el contorno y el rojo en oscuro", () => {
  const html = renderToStaticMarkup(h(Combobox, { id: "x", items: [], multiple: true, valor: [], onCambio() {} }));
  const caja = [...html.matchAll(/ class="([^"]*)"/g)].map((m) => m[1].split(" ")).find((c) => c.some((x) => x.startsWith("has-aria-invalid:")));
  exige(caja ?? [], [...contorno("has-[[aria-invalid=true]:focus-visible]"), "dark:focus-within:has-aria-invalid:border-destructive", "dark:focus-within:has-aria-invalid:ring-destructive/15"]);
});

test("ningún componente vuelve a poner a mano el borde o el anillo de error al enfocar", () => {
  const raiz = new URL("../../src/components/", import.meta.url);
  const con = readdirSync(raiz, { recursive: true })
    .filter((f) => f.endsWith(".tsx"))
    .filter((f) => /focus:(ring|border)-destructive/.test(readFileSync(new URL(f, raiz), "utf8")));
  assert.deepEqual(con, []);
});

// `cn` fusiona las clases: el contorno tiene que llegar entero al elemento que recibe el foco.
const { Entrada, AreaTexto } = await cargarTsx("components/formularios/entrada");
const { EntradaHora } = await cargarTsx("components/formularios/entrada-hora");
const { CampoCodigo } = await cargarTsx("components/formularios/campo-codigo");
const { SelectCampo } = await cargarTsx("components/formularios/select-campo");
for (const [nombre, C, props, etiqueta] of [
  ["Entrada", Entrada, {}, "input"],
  ["AreaTexto", AreaTexto, {}, "textarea"],
  ["EntradaHora", EntradaHora, { valor: "", onCambio() {} }, "input"],
  ["CampoCodigo", CampoCodigo, { valor: "", onCambio() {} }, "input"],
  ["SelectCampo", SelectCampo, { valor: "", opciones: [] }, "button"],
]) {
  test(`${nombre} con error: el elemento enfocable lleva el contorno`, () => {
    const html = renderToStaticMarkup(h(C, { id: "x", invalido: true, ...props }));
    const el = html.match(new RegExp(`<${etiqueta}[^>]*aria-invalid="true"[^>]*>`))?.[0] ?? html.match(new RegExp(`<${etiqueta}[^>]*>`))[0];
    assert.match(el, / aria-invalid="true"/);
    exige(el.match(/ class="([^"]*)"/)[1].split(" "), contorno("aria-invalid:focus-visible"));
  });
}
