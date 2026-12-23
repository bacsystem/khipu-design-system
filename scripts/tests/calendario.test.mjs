import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { dentroDeRango, nombreMes, semanasDelMes, sumarDias, sumarMeses } from "../../src/lib/calendario.ts";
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
