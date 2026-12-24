import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acotarFecha, dentroDeRango, nombreMes, semanasDelMes, sumarDias, sumarMeses } from "../../src/lib/calendario.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Calendario } = await cargarTsx("components/formularios/calendario");

/** Todos los elementos del árbol que devuelve el componente (sin entrar en componentes hijos). */
const elementos = (nodo) => (Array.isArray(nodo) ? nodo.flatMap(elementos) : nodo?.props ? [nodo, ...elementos(nodo.props.children)] : []);
const dia = (arbol, iso) => elementos(arbol).find((e) => e.props["data-iso"] === iso);
const grilla = (arbol) => elementos(arbol).find((e) => e.props.role === "grid");

/**
 * Pinta `Calendario` en setiembre de 2026, lanza un manejador suyo y devuelve el árbol resultante. Sin DOM: el cambio de estado
 * se hace durante el render, que `react-dom/server` sí repite con el estado nuevo.
 */
function tras(interactuar, props = {}) {
  let hecho = false;
  let ultimo;
  function Sonda() {
    ultimo = Calendario({ valor: "2026-09-15", onElegir: () => {}, ...props });
    if (!hecho) {
      hecho = true;
      interactuar(ultimo);
    }
    return ultimo;
  }
  renderToStaticMarkup(h(Sonda));
  return ultimo;
}

test("semanasDelMes: 6 semanas que empiezan en lunes y cubren el mes", () => {
  const semanas = semanasDelMes(2026, 8); // setiembre 2026: el 1 es martes
  assert.equal(semanas.length, 6);
  assert.ok(semanas.every((s) => s.length === 7));
  assert.deepEqual(semanas[0][0], { iso: "2026-08-31", dia: 31, delMes: false });
  assert.deepEqual(semanas[0][1], { iso: "2026-09-01", dia: 1, delMes: true });
  const delMes = semanas.flat().filter((d) => d.delMes).map((d) => d.dia);
  assert.equal(delMes.length, 30);
  assert.equal(delMes.at(-1), 30);
});

test("sumarDias cruza meses y años sin desfase de zona horaria", () => {
  assert.equal(sumarDias("2026-09-30", 1), "2026-10-01");
  assert.equal(sumarDias("2026-01-01", -1), "2025-12-31");
  assert.equal(sumarDias("2024-02-28", 1), "2024-02-29");
});

test("sumarMeses ajusta al último día cuando el mes es más corto", () => {
  assert.equal(sumarMeses("2026-01-31", 1), "2026-02-28");
  assert.equal(sumarMeses("2026-03-15", -1), "2026-02-15");
  assert.equal(sumarMeses("2026-12-10", 1), "2027-01-10");
});

test("dentroDeRango respeta min y max (inclusive) y acepta límites vacíos", () => {
  assert.ok(dentroDeRango("2026-09-15", "2026-09-01", "2026-09-30"));
  assert.ok(dentroDeRango("2026-09-01", "2026-09-01"));
  assert.ok(!dentroDeRango("2026-08-31", "2026-09-01"));
  assert.ok(!dentroDeRango("2026-10-01", undefined, "2026-09-30"));
  assert.ok(dentroDeRango("2026-10-01"));
});

test("nombreMes en español con mayúscula inicial", () => {
  assert.equal(nombreMes(2026, 8), "Setiembre 2026");
  assert.equal(nombreMes(2027, 0), "Enero 2027");
});

// Chrome enfoca el botón en el mousedown: si eso cambiara de mes, la celda se movería de fila y el clic caería en otro día (#31).
test("Calendario: enfocar un día del mes vecino no cambia el mes mostrado", () => {
  for (const iso of ["2026-10-02", "2026-08-31"]) {
    const arbol = tras((a) => dia(a, iso).props.onFocus());
    assert.equal(grilla(arbol).props["aria-label"], "Setiembre 2026", iso);
  }
});

test("Calendario: un clic en un día del mes vecino lo elige y muestra su mes", () => {
  const elegidos = [];
  const arbol = tras((a) => dia(a, "2026-10-02").props.onClick(), { onElegir: (iso) => elegidos.push(iso) });
  assert.deepEqual(elegidos, ["2026-10-02"]);
  assert.equal(grilla(arbol).props["aria-label"], "Octubre 2026");
});

test("Calendario: enfocar un día del mes mostrado lo deja como el día del tabulador", () => {
  const arbol = tras((a) => dia(a, "2026-09-10").props.onFocus());
  assert.equal(dia(arbol, "2026-09-10").props.tabIndex, 0);
  assert.equal(dia(arbol, "2026-09-15").props.tabIndex, -1);
});

test("Calendario: las flechas parten del día enfocado, aunque sea del mes vecino", () => {
  const arbol = tras((a) => grilla(a).props.onKeyDown({ key: "ArrowRight", target: { dataset: { iso: "2026-10-02" } }, preventDefault() {} }));
  assert.equal(grilla(arbol).props["aria-label"], "Octubre 2026");
  assert.equal(dia(arbol, "2026-10-03").props.tabIndex, 0);
});

test("Calendario: sin un día bajo el foco, las flechas parten del día del tabulador", () => {
  const arbol = tras((a) => grilla(a).props.onKeyDown({ key: "ArrowRight", target: {}, preventDefault() {} }));
  assert.equal(dia(arbol, "2026-09-16").props.tabIndex, 0);
});

// 2026-10-01 es jueves y del mes vecino; el `valor`, 2026-09-15, martes: partir de `foco` daría otro día en todas las teclas.
for (const [tecla, destino, mes, shiftKey] of [
  ["ArrowLeft", "2026-09-30", "Setiembre 2026"],
  ["ArrowRight", "2026-10-02", "Octubre 2026"],
  ["ArrowUp", "2026-09-24", "Setiembre 2026"],
  ["ArrowDown", "2026-10-08", "Octubre 2026"],
  ["Home", "2026-09-28", "Setiembre 2026"],
  ["End", "2026-10-04", "Octubre 2026"],
  ["PageUp", "2026-09-01", "Setiembre 2026"],
  ["PageDown", "2026-11-01", "Noviembre 2026"],
  ["PageUp", "2025-10-01", "Octubre 2025", true],
  ["PageDown", "2027-10-01", "Octubre 2027", true],
]) {
  test(`Calendario: ${shiftKey ? "Shift+" : ""}${tecla} desde un día del mes vecino va a ${destino}`, () => {
    const arbol = tras((a) => grilla(a).props.onKeyDown({ key: tecla, shiftKey, target: { dataset: { iso: "2026-10-01" } }, preventDefault() {} }));
    assert.equal(grilla(arbol).props["aria-label"], mes);
    assert.equal(dia(arbol, destino).props.tabIndex, 0);
  });
}

test("acotarFecha lleva al límite lo que cae fuera y deja lo de dentro", () => {
  assert.equal(acotarFecha("2026-09-21", "2026-09-10", "2026-09-20"), "2026-09-20");
  assert.equal(acotarFecha("2026-08-31", "2026-09-10", "2026-09-20"), "2026-09-10");
  assert.equal(acotarFecha("2026-09-15", "2026-09-10", "2026-09-20"), "2026-09-15");
  assert.equal(acotarFecha("2027-01-01"), "2027-01-01");
});

// #182: el mes mostrado sale del día del foco; si la tecla llevaba a un día deshabilitado, el mes cambiaba y el foco no.
const pulsar = (key, desde, props, shiftKey = false) =>
  tras((a) => grilla(a).props.onKeyDown({ key, shiftKey, target: { dataset: { iso: desde } }, preventDefault() {} }), props);

for (const [tecla, shiftKey, limite, props] of [
  ["ArrowRight", false, "2026-09-30", { max: "2026-09-30" }],
  ["ArrowDown", false, "2026-09-30", { max: "2026-09-30" }],
  ["End", false, "2026-09-30", { max: "2026-09-30" }],
  ["PageDown", false, "2026-09-30", { max: "2026-09-30" }],
  ["PageDown", true, "2026-09-30", { max: "2026-09-30" }],
  ["ArrowLeft", false, "2026-09-01", { min: "2026-09-01" }],
  ["ArrowUp", false, "2026-09-01", { min: "2026-09-01" }],
  ["Home", false, "2026-09-01", { min: "2026-09-01" }],
  ["PageUp", false, "2026-09-01", { min: "2026-09-01" }],
  ["PageUp", true, "2026-09-01", { min: "2026-09-01" }],
]) {
  test(`Calendario: ${shiftKey ? "Shift+" : ""}${tecla} en el límite deja el mes y el foco donde están`, () => {
    const arbol = pulsar(tecla, limite, { valor: limite, ...props }, shiftKey);
    assert.equal(grilla(arbol).props["aria-label"], "Setiembre 2026");
    assert.equal(dia(arbol, limite).props.tabIndex, 0);
  });
}

test("Calendario: una tecla que se pasa del límite llega al último día habilitado", () => {
  const arbol = pulsar("PageDown", "2026-09-15", { max: "2026-10-05" });
  assert.equal(grilla(arbol).props["aria-label"], "Octubre 2026");
  assert.equal(dia(arbol, "2026-10-05").props.tabIndex, 0);
  assert.equal(dia(arbol, "2026-10-05").props.disabled, false);
  const atras = pulsar("ArrowUp", "2026-09-15", { min: "2026-09-10" });
  assert.equal(dia(atras, "2026-09-10").props.tabIndex, 0);
});

// El límite con el foco puede ser una celda del mes vecino: volver a él no puede llevarse la vista a su mes.
test("Calendario: en un límite que es del mes vecino, la tecla no cambia de mes", () => {
  const arbol = pulsar("ArrowRight", "2026-10-02", { max: "2026-10-02" });
  assert.equal(grilla(arbol).props["aria-label"], "Setiembre 2026");
});

// Sin límites también: si la tecla lleva al mismo día que ya tiene el foco, la vista no salta a su mes (como en la grilla WAI-ARIA).
test("Calendario: Inicio y Fin sobre el mismo día, aunque sea del mes vecino, no cambian el mes mostrado", () => {
  for (const [tecla, iso] of [["Home", "2026-10-05"], ["End", "2026-10-04"]]) {
    assert.equal(grilla(pulsar(tecla, iso, {})).props["aria-label"], "Setiembre 2026", tecla);
  }
});

// #213: la cabecera llevaba a meses sin días habilitados y un `valor` fuera de rango dejaba la rejilla sin día tabulable.
const flecha = (a, nombre) => elementos(a).find((e) => e.props["aria-label"] === nombre);
const tabulables = (a) => elementos(a).filter((e) => e.props["data-iso"] && e.props.tabIndex === 0);
const mesDe = (a) => grilla(a).props["aria-label"];

for (const [nombre, props, iso] of [
  ["Mes anterior", { min: "2026-09-01" }, "2026-09-15"],
  ["Mes siguiente", { max: "2026-09-30" }, "2026-09-15"],
]) {
  test(`Calendario: «${nombre}» no lleva a un mes sin días habilitados`, () => {
    const antes = tras(() => {}, props);
    assert.equal(flecha(antes, nombre).props["aria-disabled"], true);
    assert.equal(flecha(antes, nombre).props.disabled, undefined, "deshabilitado de verdad, el foco caería en <body>");
    const despues = tras((a) => flecha(a, nombre).props.onClick(), props);
    assert.equal(mesDe(despues), "Setiembre 2026");
    assert.equal(dia(despues, iso).props.tabIndex, 0, "el día del tabulador no se mueve");
  });
}

test("Calendario: con un solo día habilitado en el mes vecino, la flecha lleva a él", () => {
  for (const [nombre, props, mes, iso] of [
    ["Mes anterior", { min: "2026-08-31" }, "Agosto 2026", "2026-08-31"],
    ["Mes siguiente", { max: "2026-10-01" }, "Octubre 2026", "2026-10-01"],
  ]) {
    assert.equal(flecha(tras(() => {}, props), nombre).props["aria-disabled"], undefined, nombre);
    const despues = tras((a) => flecha(a, nombre).props.onClick(), props);
    assert.equal(mesDe(despues), mes);
    assert.deepEqual(tabulables(despues).map((e) => e.props["data-iso"]), [iso]);
  }
});

for (const [caso, props, iso, mes] of [
  ["valor anterior a min", { valor: "2026-01-15", min: "2026-09-10" }, "2026-09-10", "Setiembre 2026"],
  ["valor posterior a max", { valor: "2027-05-01", max: "2026-09-20" }, "2026-09-20", "Setiembre 2026"],
  ["sin valor y hoy anterior a min", { valor: undefined, min: "2999-01-10" }, "2999-01-10", "Enero 2999"],
  ["sin valor y hoy posterior a max", { valor: undefined, max: "2000-03-05" }, "2000-03-05", "Marzo 2000"],
]) {
  test(`Calendario: ${caso}: un solo día tabulable y habilitado`, () => {
    const arbol = tras(() => {}, props);
    assert.equal(mesDe(arbol), mes);
    assert.deepEqual(tabulables(arbol).map((e) => [e.props["data-iso"], e.props.disabled]), [[iso, false]]);
  });
}

test("Calendario: sin min ni max las dos flechas cambian de mes", () => {
  for (const [nombre, mes] of [["Mes anterior", "Agosto 2026"], ["Mes siguiente", "Octubre 2026"]]) {
    assert.equal(flecha(tras(() => {}), nombre).props["aria-disabled"], undefined);
    assert.equal(mesDe(tras((a) => flecha(a, nombre).props.onClick())), mes);
  }
});
