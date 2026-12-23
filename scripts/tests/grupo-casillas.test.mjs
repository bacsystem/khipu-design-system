import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { estadoPadre, alternarTodas, ordenarSeleccion } = await cargarTsx("lib/grupo-casillas");
const { Casilla } = await cargarTsx("components/formularios/casilla");
const { GrupoCasillas } = await cargarTsx("components/formularios/grupo-casillas");
const { GrupoCampos } = await cargarTsx("components/formularios/grupo-campos");

const opciones = [
  { valor: "ver", etiqueta: "Ver" },
  { valor: "crear", etiqueta: "Crear" },
  { valor: "anular", etiqueta: "Anular" },
];
const conFijas = [
  { valor: "ver", etiqueta: "Ver", disabled: true },
  { valor: "crear", etiqueta: "Crear" },
  { valor: "anular", etiqueta: "Anular", disabled: true },
];

const pintar = (componente, props, ...hijos) => renderToStaticMarkup(h(componente, props, ...hijos));
/** Las casillas en el orden en que se pintan, con los atributos que importan. */
const casillas = (html) =>
  [...html.matchAll(/<span[^>]*role="checkbox"[^>]*>/g)].map(([etiqueta]) => ({
    estado: etiqueta.match(/aria-checked="(\w+)"/)[1],
    invalida: etiqueta.includes('aria-invalid="true"'),
    descrita: etiqueta.match(/aria-describedby="([^"]*)"/)?.[1],
    deshabilitada: etiqueta.includes("data-disabled"),
  }));
const inputs = (html) => [...html.matchAll(/<input[^>]*type="checkbox"[^>]*>/g)].map(([i]) => i);
const atributo = (marca, nombre) => marca.match(new RegExp(` ${nombre}="([^"]*)"`))?.[1];

test("estadoPadre: nada, parcial y todas; lo que no es una opción no cuenta", () => {
  assert.deepEqual(estadoPadre(opciones, []), { marcado: false, indeterminado: false });
  assert.deepEqual(estadoPadre(opciones, ["crear"]), { marcado: false, indeterminado: true });
  assert.deepEqual(estadoPadre(opciones, ["anular", "ver", "crear"]), { marcado: true, indeterminado: false });
  assert.deepEqual(estadoPadre(opciones, ["x", "y", "z"]), { marcado: false, indeterminado: false });
  assert.deepEqual(estadoPadre([], []), { marcado: false, indeterminado: false });
});

test("estadoPadre: una deshabilitada sin marcar deja al padre en parcial", () => {
  assert.deepEqual(estadoPadre(conFijas, ["ver", "crear"]), { marcado: false, indeterminado: true });
});

test("ordenarSeleccion: orden de las opciones, sin repetidos y con lo desconocido al final", () => {
  assert.deepEqual(ordenarSeleccion(opciones, ["otro", "anular", "ver", "ver"]), ["ver", "anular", "otro"]);
});

test("alternarTodas: desde vacío o parcial marca todas; con todas, desmarca", () => {
  assert.deepEqual(alternarTodas(opciones, []), ["ver", "crear", "anular"]);
  assert.deepEqual(alternarTodas(opciones, ["anular"]), ["ver", "crear", "anular"]);
  assert.deepEqual(alternarTodas(opciones, ["ver", "crear", "anular"]), []);
});

test("alternarTodas: las deshabilitadas y los valores ajenos se conservan", () => {
  assert.deepEqual(alternarTodas(conFijas, ["ver", "otro"]), ["ver", "crear", "otro"]);
  assert.deepEqual(alternarTodas(conFijas, ["ver", "crear", "otro"]), ["ver", "otro"]);
  assert.deepEqual(alternarTodas(conFijas, []), ["crear"]);
});

test("Casilla indeterminada: aria-checked mixed, fondo de marcada y un guion", () => {
  const base = { id: "c", etiqueta: "Todos" };
  const parcial = pintar(Casilla, { ...base, indeterminado: true });
  const marcada = pintar(Casilla, { ...base, checked: true });
  assert.equal(casillas(parcial)[0].estado, "mixed");
  assert.match(parcial, /<span data-indeterminate="" role="checkbox"/);
  assert.match(parcial, /data-indeterminate:bg-primary/);
  const trazo = (html) => html.match(/<path d="([^"]*)"/)[1];
  assert.notEqual(trazo(parcial), trazo(marcada), "el guion no es el check");
  assert.equal(pintar(Casilla, { ...base, checked: true, indeterminado: false }), marcada);
});

test("GrupoCasillas: el fieldset se nombra por su leyenda ya en el HTML del servidor", () => {
  const html = pintar(GrupoCasillas, { leyenda: "Permisos", opciones });
  const idLeyenda = atributo(html.match(/<fieldset[^>]*>/)[0], "aria-labelledby");
  assert.ok(idLeyenda);
  assert.match(html, new RegExp(`<div[^>]*id="${idLeyenda}"[^>]*>Permisos</div>`));
});

test("GrupoCasillas: junto a un grupo más alto no reparte la altura sobrante entre sus filas", () => {
  const fieldset = pintar(GrupoCasillas, { leyenda: "P", opciones }).match(/<fieldset[^>]*>/)[0];
  assert.match(atributo(fieldset, "class"), /(^| )content-start( |$)/);
});

test("GrupoCampos: el título pesa lo que dice el token text-titulo, como CabeceraSeccion", () => {
  const leyenda = pintar(GrupoCampos, { leyenda: "Cliente" }, "x").match(/<div([^>]*)>Cliente<\/div>/)[1];
  assert.match(atributo(leyenda, "class"), /(^| )text-titulo( |$)/);
  assert.doesNotMatch(atributo(leyenda, "class"), /(^| )font-/);
});

test("GrupoCasillas: el padre refleja nada, parcial y todas; sin seleccionarTodos no existe", () => {
  const estados = (valor) => casillas(pintar(GrupoCasillas, { leyenda: "P", opciones, valor, seleccionarTodos: true })).map((c) => c.estado);
  assert.deepEqual(estados([]), ["false", "false", "false", "false"]);
  assert.deepEqual(estados(["crear"]), ["mixed", "false", "true", "false"]);
  assert.deepEqual(estados(["ver", "crear", "anular"]), ["true", "true", "true", "true"]);
  assert.equal(casillas(pintar(GrupoCasillas, { leyenda: "P", opciones })).length, 3);
  assert.doesNotMatch(pintar(GrupoCasillas, { leyenda: "P", opciones }), /Seleccionar todos/);
});

test("GrupoCasillas: defaultValor marca sin control y el texto del padre se puede traducir", () => {
  const html = pintar(GrupoCasillas, { leyenda: "P", opciones, defaultValor: ["anular"], seleccionarTodos: true, textoSeleccionarTodos: "Select all" });
  assert.deepEqual(casillas(html).map((c) => c.estado), ["mixed", "false", "false", "true"]);
  assert.match(html, /Select all/);
});

test("GrupoCasillas: con nombre, cada marcada envía nombre=valor y el padre no se envía", () => {
  const html = pintar(GrupoCasillas, { leyenda: "P", opciones, defaultValor: ["crear"], nombre: "permisos", seleccionarTodos: true });
  const [padre, ...hijas] = inputs(html);
  assert.equal(atributo(padre, "name"), undefined);
  assert.deepEqual(hijas.map((i) => atributo(i, "name")), ["permisos", "permisos", "permisos"]);
  assert.equal(atributo(hijas[1], "value"), "crear");
  assert.match(hijas[1], / checked=""/);
});

test("GrupoCasillas: cada etiqueta apunta a su input", () => {
  const html = pintar(GrupoCasillas, { leyenda: "P", opciones, seleccionarTodos: true });
  const paraQuien = [...html.matchAll(/<label for="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(paraQuien, inputs(html).map((i) => atributo(i, "id")));
  assert.equal(new Set(paraQuien).size, 4);
});

test("GrupoCasillas: disabled alcanza a todas; con todas las opciones fijas el padre también", () => {
  const de = (props) => casillas(pintar(GrupoCasillas, { leyenda: "P", opciones, seleccionarTodos: true, ...props })).map((c) => c.deshabilitada);
  assert.deepEqual(de({ disabled: true }), [true, true, true, true]);
  const atenuadas = pintar(GrupoCasillas, { leyenda: "P", opciones, seleccionarTodos: true, disabled: true }).match(/<label [^>]*opacity-60/g);
  assert.equal(atenuadas?.length, 4, "las etiquetas también se atenúan");
  assert.deepEqual(de({ opciones: conFijas }), [false, true, false, true]);
  assert.deepEqual(de({ opciones: opciones.map((o) => ({ ...o, disabled: true })) }), [true, true, true, true]);
});

test("GrupoCasillas: el error se anuncia, marca las casillas y las describe; la ayuda solo describe el grupo", () => {
  const conError = pintar(GrupoCasillas, { leyenda: "P", opciones, ayuda: "Al menos uno", error: "Elige uno", seleccionarTodos: true });
  const idError = conError.match(/<p id="([^"]*)" role="alert"[^>]*>Elige uno<\/p>/)[1];
  assert.equal(atributo(conError.match(/<fieldset[^>]*>/)[0], "aria-describedby"), idError);
  assert.ok(casillas(conError).every((c) => c.invalida && c.descrita === idError));
  assert.doesNotMatch(conError, /Al menos uno/);
  const conAyuda = pintar(GrupoCasillas, { leyenda: "P", opciones, ayuda: "Al menos uno" });
  const idAyuda = conAyuda.match(/<p id="([^"]*)"[^>]*>Al menos uno<\/p>/)[1];
  assert.equal(atributo(conAyuda.match(/<fieldset[^>]*>/)[0], "aria-describedby"), idAyuda);
  assert.ok(casillas(conAyuda).every((c) => !c.invalida && c.descrita === undefined));
});

test("GrupoCampos: fieldset nombrado por la leyenda, descrito, a todo el ancho y con sus columnas", () => {
  const html = pintar(GrupoCampos, { leyenda: "Cliente", descripcion: "Datos fiscales" }, h("input", { name: "ruc" }));
  const fieldset = html.match(/<fieldset[^>]*>/)[0];
  assert.match(html, new RegExp(`<div[^>]*id="${atributo(fieldset, "aria-labelledby")}"[^>]*>Cliente</div>`));
  assert.match(html, new RegExp(`<p id="${atributo(fieldset, "aria-describedby")}"[^>]*>Datos fiscales</p>`));
  assert.match(atributo(fieldset, "class"), /\bcol-span-full\b/);
  assert.match(html, /md:grid-cols-2"><input name="ruc"\/>/);
  assert.match(pintar(GrupoCampos, { leyenda: "C", columnas: 3 }, "x"), /md:grid-cols-3">x/);
  assert.doesNotMatch(pintar(GrupoCampos, { leyenda: "C", columnas: 1 }, "x"), /md:grid-cols|aria-describedby/);
});
