import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acotarMes, esMesIso } from "../../src/lib/calendario.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

// #120: `EntradaMes`, un período `YYYY-MM`.
const { EntradaMes, CalendarioMes } = await cargarTsx("components/formularios/entrada-mes");

const pintar = (C, props) => renderToStaticMarkup(h(C, props));
const grilla = (p) => pintar(CalendarioMes, { locale: "es", onElegir() {}, ...p });
const boton = (html, mes) => html.match(new RegExp(`<td[^>]*><button[^>]*data-iso="${mes}"[^>]*>`))?.[0] ?? "";

/** Llama a `CalendarioMes` dentro de una sonda y aplica `interactuar` una vez: el estado cambia durante el render, sin DOM. */
function tras(interactuar, props) {
  let hecho = false;
  let arbol;
  function Sonda() {
    arbol = CalendarioMes({ locale: "es", onElegir() {}, ...props });
    if (!hecho) {
      hecho = true;
      interactuar(arbol);
    }
    return arbol;
  }
  renderToStaticMarkup(h(Sonda));
  return arbol;
}
const elementos = (nodo, filtro) =>
  Array.isArray(nodo) ? nodo.flatMap((n) => elementos(n, filtro)) : nodo?.props ? [...(filtro(nodo) ? [nodo] : []), ...elementos(nodo.props.children, filtro)] : [];
const anioDe = (arbol) => elementos(arbol, (e) => e.props["aria-live"] === "polite")[0].props.children;
const tabulable = (arbol) => elementos(arbol, (e) => e.props.tabIndex === 0).map((e) => e.props["data-iso"]);
const tecla = (key, iso) => (arbol) => elementos(arbol, (e) => e.props.role === "grid")[0].props.onKeyDown({ key, target: { dataset: { iso } }, preventDefault() {} });

test("esMesIso y acotarMes", () => {
  for (const si of ["2026-01", "2026-12"]) assert.ok(esMesIso(si), si);
  for (const no of ["2026-00", "2026-13", "2026-1", "2026-09-01", "", undefined]) assert.ok(!esMesIso(no), String(no));
  assert.equal(acotarMes("2026-01", "2026-03", "2026-09"), "2026-03");
  assert.equal(acotarMes("2026-12", "2026-03", "2026-09"), "2026-09");
  assert.equal(acotarMes("2026-05", "2026-03", "2026-09"), "2026-05");
  assert.equal(acotarMes("2026-05", "abc", ""), "2026-05");
});

test("el disparador escribe el mes según locale y deja el placeholder si el valor no es un mes", () => {
  assert.match(pintar(EntradaMes, { id: "m", valor: "2026-09" }), />Setiembre 2026</);
  assert.match(pintar(EntradaMes, { id: "m", valor: "2026-09", locale: "en" }), />September 2026</);
  assert.match(pintar(EntradaMes, { id: "m" }), />Elegir mes</);
  assert.match(pintar(EntradaMes, { id: "m", valor: "2026-13" }), />Elegir mes</);
  assert.match(pintar(EntradaMes, { id: "m", locale: "en" }), />Pick a month</);
  const con = pintar(EntradaMes, { id: "m", valor: "2026-09", limpiable: true, nombre: "periodo" });
  assert.match(con, /<input type="hidden" name="periodo" value="2026-09"/);
  assert.match(con, /aria-label="Quitar el mes"/);
});

test("la grilla: 12 meses en 4 filas, el elegido marcado y los de fuera deshabilitados", () => {
  const html = grilla({ valor: "2026-09", min: "2026-03", max: "2026-10" });
  assert.equal(html.match(/<tr>/g).length, 4);
  assert.equal(html.match(/<td/g).length, 12);
  assert.match(boton(html, "2026-09"), /aria-selected="true".*tabindex="0".*aria-label="Setiembre 2026"/);
  assert.match(boton(html, "2026-02"), /aria-disabled="true"/);
  assert.match(boton(html, "2026-11"), /aria-disabled="true"/);
  assert.doesNotMatch(boton(html, "2026-03"), /aria-disabled/);
  assert.match(html, /aria-label="Año anterior" aria-disabled="true"/);
  assert.match(html, /aria-label="Año siguiente" aria-disabled="true"/);
  for (const c of ["h-control", "focus-visible:outline-ring"]) assert.ok(boton(html, "2026-05").includes(c), c);
  const en = grilla({ valor: "2026-09", locale: "en", etiquetaAnioSiguiente: "Later" });
  assert.match(en, />September</);
  assert.match(en, /aria-label="Previous year".*aria-label="Later"/);
});

test("un valor fuera de rango no sale elegido y abre en el límite más cercano", () => {
  const html = grilla({ valor: "2026-01", min: "2026-03" });
  assert.doesNotMatch(html, /aria-selected="true"/);
  assert.match(boton(html, "2026-03"), /tabindex="0"/);
});

test("un clic en un mes fuera de rango no elige", () => {
  const elegidos = [];
  const arbol = tras(() => {}, { valor: "2026-09", min: "2026-03", onElegir: (m) => elegidos.push(m) });
  for (const mes of ["2026-02", "2026-04"]) elementos(arbol, (e) => e.props["data-iso"] === mes)[0].props.onClick();
  assert.deepEqual(elegidos, ["2026-04"]);
});

for (const [key, destino] of [["ArrowLeft", "2026-08"], ["ArrowRight", "2026-10"], ["ArrowUp", "2026-06"], ["ArrowDown", "2026-12"], ["Home", "2026-01"], ["End", "2026-12"], ["PageUp", "2025-09"], ["PageDown", "2027-09"]]) {
  test(`teclado: ${key} desde setiembre de 2026 va a ${destino}`, () => {
    const arbol = tras(tecla(key, "2026-09"), { valor: "2026-09" });
    assert.deepEqual(tabulable(arbol), [destino]);
    assert.equal(anioDe(arbol), Number(destino.slice(0, 4)));
  });
}

test("el teclado se detiene en min y max, y las flechas de año se acotan", () => {
  assert.deepEqual(tabulable(tras(tecla("PageDown", "2026-09"), { valor: "2026-09", max: "2026-11" })), ["2026-11"]);
  const otro = tras((a) => elementos(a, (e) => e.props["aria-label"] === "Año anterior")[0].props.onClick(), { valor: "2026-09", min: "2025-11" });
  assert.deepEqual(tabulable(otro), ["2025-11"]);
});

for (const [key, desde, destino] of [["ArrowRight", "2026-12", "2027-01"], ["ArrowDown", "2026-11", "2027-02"], ["ArrowLeft", "2026-01", "2025-12"], ["ArrowUp", "2026-02", "2025-11"]]) {
  test(`teclado: ${key} desde ${desde} cruza de año hasta ${destino}`, () => {
    const arbol = tras(tecla(key, desde), { valor: desde });
    assert.deepEqual(tabulable(arbol), [destino]);
    assert.equal(anioDe(arbol), Number(destino.slice(0, 4)));
  });
}

test("un mes deshabilitado que recibe el foco no pasa a ser el del tabulador ni el origen de las teclas", () => {
  const props = { valor: "2025-03", min: "2025-03" };
  const enfocar = (mes) => (a) => elementos(a, (e) => e.props["data-iso"] === mes)[0].props.onFocus();
  // El del tabulador se queda donde estaba: ni el deshabilitado ni el límite más cercano.
  assert.deepEqual(tabulable(tras(enfocar("2025-02"), { ...props, valor: "2025-09" })), ["2025-09"]);
  assert.deepEqual(tabulable(tras(enfocar("2025-05"), props)), ["2025-05"]);
  assert.deepEqual(tabulable(tras(tecla("ArrowRight", "2025-02"), props)), ["2025-04"]);
});
