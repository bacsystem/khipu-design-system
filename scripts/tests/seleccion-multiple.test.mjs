import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { aceptaCambioMultiple, opcionesElegidas, repartirChips, retrocederEnBuscador } = await cargarTsx("lib/seleccion-multiple");
const { Combobox } = await cargarTsx("components/formularios/combobox");
const { SelectCampo } = await cargarTsx("components/formularios/select-campo");
const { ChipQuitable } = await cargarTsx("components/formularios/chip-quitable");

const items = [
  { value: "lim", label: "Lima" },
  { value: "aqp", label: "Arequipa" },
  { value: "cus", label: "Cusco" },
  { value: "piu", label: "Piura" },
];
const combo = (props) => renderToStaticMarkup(h(Combobox, { id: "x", items, multiple: true, valor: [], ...props }));
const select = (props) => renderToStaticMarkup(h(SelectCampo, { id: "x", opciones: items, multiple: true, valor: [], ...props }));
const quitar = (html) => [...html.matchAll(/aria-label="Quitar ([^"]*)"/g)].map((m) => m[1]);
const texto = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

test("opcionesElegidas: en el orden del valor, sin repetidos, y conserva lo que no está en el catálogo", () => {
  assert.deepEqual(
    opcionesElegidas(items, ["cus", "lim", "cus", "zzz"]).map((o) => [o.value, o.label]),
    [["cus", "Cusco"], ["lim", "Lima"], ["zzz", "zzz"]],
  );
});

test("repartirChips: los primeros max a la vista y el resto oculto", () => {
  assert.deepEqual(repartirChips([1, 2, 3, 4], 2), { visibles: [1, 2], ocultos: [3, 4] });
  assert.deepEqual(repartirChips([1, 2], 2), { visibles: [1, 2], ocultos: [] });
  assert.deepEqual(repartirChips([1, 2], 0), { visibles: [], ocultos: [1, 2] });
  assert.deepEqual(repartirChips([1, 2, 3, 4], -3), { visibles: [], ocultos: [1, 2, 3, 4] }, "un tope negativo no recorta desde el final");
});

const tecla = (cambios = {}, escrito = "") => {
  const e = { key: "Backspace", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, currentTarget: { value: escrito }, frenado: false, ...cambios };
  e.preventBaseUIHandler = () => (e.frenado = true);
  return e;
};
const retroceder = (evento, ocultos) => {
  let recibido;
  retrocederEnBuscador(evento, ["lim", "aqp", "cus"], ocultos, (v) => (recibido = v));
  return { recibido, frenado: evento.frenado };
};

test("retroceder: con elegidos tras «+N» quita el último elegido y frena a base-ui", () => {
  assert.deepEqual(retroceder(tecla(), 1), { recibido: ["lim", "aqp"], frenado: true });
});

test("retroceder: sin ocultos, con texto, con otra tecla o con un modificador no hace nada", () => {
  const nada = { recibido: undefined, frenado: false };
  assert.deepEqual(retroceder(tecla(), 0), nada);
  assert.deepEqual(retroceder(tecla({}, "a"), 1), nada);
  assert.deepEqual(retroceder(tecla({ key: "Delete" }), 1), nada);
  for (const m of ["ctrlKey", "metaKey", "altKey", "shiftKey"]) assert.deepEqual(retroceder(tecla({ [m]: true }), 1), nada, m);
});

const cambio = (reason) => {
  const llamadas = [];
  const aceptado = aceptaCambioMultiple({ reason, cancel: () => llamadas.push("cancel"), allowPropagation: () => llamadas.push("allowPropagation") });
  return { aceptado, llamadas };
};

test("Escape no vacía la selección múltiple: se cancela y la tecla sigue (un diálogo se cierra)", () => {
  assert.deepEqual(cambio("escape-key"), { aceptado: false, llamadas: ["cancel", "allowPropagation"] });
});

test("los demás cambios de la selección múltiple se aceptan sin tocarlos", () => {
  for (const reason of ["item-press", "chip-remove-press", "none"]) assert.deepEqual(cambio(reason), { aceptado: true, llamadas: [] }, reason);
});

test("Combobox multiple: con un solo oculto, el texto por defecto va en singular", () => {
  assert.match(combo({ valor: ["lim", "aqp", "cus"] }), /<span class="sr-only">1 más seleccionado<\/span>/);
});

test("Combobox multiple: pinta 2 chips y «+N» con los ocultos", () => {
  const html = combo({ valor: ["lim", "aqp", "cus", "piu"] });
  assert.deepEqual(quitar(html), ["Lima", "Arequipa"]);
  assert.match(html, /title="Cusco, Piura"/);
  assert.match(html, /<span aria-hidden="true">\+2<\/span><span class="sr-only">2 más seleccionados<\/span>/);
  assert.match(html, /aria-label="Seleccionados"/);
});

test("Combobox multiple: maxChipsVisibles y los textos se cambian", () => {
  const html = combo({
    valor: ["lim", "aqp", "cus", "piu"],
    maxChipsVisibles: 3,
    textoMas: (n) => `y ${n}`,
    etiquetaMas: (n) => `${n} more`,
    etiquetaQuitar: (l) => `Remove ${l}`,
    etiquetaSeleccion: "Selected",
  });
  assert.equal([...html.matchAll(/aria-label="Remove /g)].length, 3);
  assert.match(html, /y 1<\/span><span class="sr-only">1 more/);
  assert.match(html, /aria-label="Selected"/);
});

test("Combobox multiple: sin ocultos no hay «+N»; vacío muestra el placeholder y no hay grupo de chips", () => {
  assert.doesNotMatch(combo({ valor: ["lim", "aqp"] }), /sr-only/);
  const vacio = combo({ placeholder: "Elige…" });
  assert.match(vacio, /placeholder="Elige…"/);
  assert.doesNotMatch(vacio, /Seleccionados|Quitar/);
  assert.doesNotMatch(combo({ placeholder: "Elige…", valor: ["lim"] }), /placeholder=/);
});

test("Combobox multiple: la caja mide h-control, recibe className y el input lleva el error", () => {
  const html = combo({ valor: ["lim"], invalido: true, describidoPor: "m", className: "mi-caja" });
  const caja = html.match(/<div[^>]*class="([^"]*mi-caja[^"]*)"/)?.[1];
  assert.match(caja ?? "", /(^| )h-control( |$)/);
  const input = html.match(/<input[^>]*id="x"[^>]*>/)[0];
  assert.match(input, /aria-invalid="true"/);
  assert.match(input, /aria-describedby="m"/);
});

test("Combobox multiple deshabilitado: el input y los botones de quitar quedan deshabilitados", () => {
  const html = combo({ valor: ["lim"], disabled: true });
  assert.match(html.match(/<input[^>]*id="x"[^>]*>/)[0], /disabled=""/);
  assert.match(html.match(/<button[^>]*aria-label="Quitar Lima"[^>]*>/)[0], /aria-disabled="true"|disabled=""/);
});

test("Combobox sin multiple: no pinta chips", () => {
  const html = renderToStaticMarkup(h(Combobox, { id: "x", items, valor: "lim" }));
  assert.doesNotMatch(html, /Quitar|sr-only/);
});

test("SelectCampo multiple: resume cuántas van, en singular y plural y traducible", () => {
  assert.match(texto(select({ valor: ["lim", "aqp", "cus"] })), /3 seleccionados/);
  assert.match(texto(select({ valor: ["lim"] })), /1 seleccionado(?!s)/);
  assert.match(texto(select({ valor: ["lim", "lim"] })), /1 seleccionado(?!s)/, "un valor repetido cuenta una vez");
  assert.match(texto(select({ valor: ["lim", "aqp"], textoResumen: (n) => `${n} selected` })), /2 selected/);
});

test("SelectCampo multiple: sin elegidas muestra el placeholder como tal", () => {
  const html = select({ placeholder: "Todos" });
  assert.match(texto(html), /Todos/);
  assert.doesNotMatch(texto(html), /seleccionad/);
  assert.match(html.match(/<button[^>]*id="x"[^>]*>/)[0], /data-placeholder/);
});

test("SelectCampo multiple con nombre: un input oculto por valor para el form nativo", () => {
  const html = select({ valor: ["lim", "cus"], nombre: "sede" });
  assert.deepEqual([...html.matchAll(/<input[^>]*name="sede"[^>]*value="([^"]*)"/g)].map((m) => m[1]), ["lim", "cus"]);
});

test("ChipQuitable suelto: el texto y un botón nombrado, sin base-ui", () => {
  const html = renderToStaticMarkup(h(ChipQuitable, { etiquetaQuitar: "Quitar urgente" }, "urgente"));
  assert.match(html, /<button type="button" aria-label="Quitar urgente"/);
  assert.match(texto(html), /urgente/);
  assert.match(renderToStaticMarkup(h(ChipQuitable, { etiquetaQuitar: "Q", disabled: true }, "a")), /disabled=""/);
});
