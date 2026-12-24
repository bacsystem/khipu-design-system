// IndiceSecciones (#127): qué sección se marca, el salto (foco, «reducir movimiento») y lo que pinta el componente.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, mock, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";
import { montarEnCliente } from "./montar-en-cliente.mjs";

const { seccionActiva, seguirSecciones, saltarASeccion, REPOSO_SALTO } = await cargarTsx("lib/navegacion");
const { IndiceSecciones } = await cargarTsx("components/navegacion/indice-secciones");

const p = (id, arriba, linea = 72) => ({ id, arriba, linea });

test("seccionActiva: la última que pasó su línea; antes de la primera, la primera; al final, la última", () => {
  assert.equal(seccionActiva([p("a", 200), p("b", 600)], false), "a");
  assert.equal(seccionActiva([p("a", -500), p("b", 72), p("c", 400)], false), "b");
  assert.equal(seccionActiva([p("a", -500), p("b", 72.6)], false), "b", "tolera la fracción de píxel del zoom");
  assert.equal(seccionActiva([p("a", -500), p("b", 74)], false), "a");
  assert.equal(seccionActiva([p("a", -500), p("b", 90, 96)], false), "b", "cada sección con su línea");
  assert.equal(seccionActiva([p("a", -500), p("b", 300), p("c", 500)], true), "c");
  assert.equal(seccionActiva([], false), null);
  assert.equal(seccionActiva([], true), null);
});

/**
 * Una ventana y un documento de mentira: `elementos` es `{ id: { arriba, margen } }`. Como en el navegador, quitar un oyente exige el mismo
 * `capture`, y `requestAnimationFrame` no corre hasta `cuadro()`.
 */
function entorno(elementos, { scrollY = 0, alto = 800, total = 3000, reducido = false } = {}) {
  const oyentes = {};
  const opciones = {};
  const cuadros = new Map();
  const observadores = [];
  const llamadas = [];
  let siguiente = 0;
  const captura = (o) => (typeof o === "boolean" ? o : Boolean(o?.capture));
  const nodo = (id) => {
    const atributos = new Map();
    return {
      id,
      style: {},
      getBoundingClientRect: () => ({ top: elementos[id].arriba }),
      hasAttribute: (n) => atributos.has(n),
      setAttribute: (n, v) => atributos.set(n, v),
      atributos,
      scrollIntoView: (o) => llamadas.push(["scroll", id, o]),
      focus: (o) => llamadas.push(["foco", id, o]),
    };
  };
  const nodos = Object.fromEntries(Object.keys(elementos).map((id) => [id, nodo(id)]));
  const ventana = {
    scrollY,
    innerHeight: alto,
    addEventListener: (tipo, f, o) => {
      oyentes[tipo] = f;
      opciones[tipo] = o;
    },
    removeEventListener: (tipo, f, o) => oyentes[tipo] === f && captura(o) === captura(opciones[tipo]) && delete oyentes[tipo],
    requestAnimationFrame: (f) => (cuadros.set(++siguiente, f), siguiente),
    cancelAnimationFrame: (n) => cuadros.delete(n),
    getComputedStyle: (n) => ({ scrollMarginTop: n.style.scrollMarginTop ?? elementos[n.id].margen ?? "0px" }),
    matchMedia: (consulta) => ({ matches: reducido && consulta === "(prefers-reduced-motion: reduce)" }),
    history: { replaceState: (...a) => llamadas.push(["url", a[2]]) },
  };
  globalThis.window = ventana;
  globalThis.document = { getElementById: (id) => nodos[id] ?? null, documentElement: { scrollHeight: total }, body: {} };
  globalThis.ResizeObserver = class {
    constructor(alCambiar) {
      observadores.push(Object.assign(this, { alCambiar, activo: false }));
    }
    observe() {
      this.activo = true;
    }
    disconnect() {
      this.activo = false;
    }
  };
  const cuadro = () => {
    const pendientes = [...cuadros.values()];
    cuadros.clear();
    pendientes.forEach((f) => f());
  };
  return { ventana, oyentes, opciones, cuadros, cuadro, observadores, llamadas, nodos };
}

afterEach(() => {
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.ResizeObserver;
  mock.timers.reset();
});

test("seguirSecciones: mide una vez por fotograma, al empezar y al desplazar, redimensionar o cambiar el contenido", () => {
  const elementos = { a: { arriba: 100 }, b: { arriba: 900 } };
  const { oyentes, opciones, cuadros, cuadro, observadores } = entorno(elementos);
  const vistas = [];
  seguirSecciones(["a", "falta", "b"], 72, (id) => vistas.push(id));
  assert.deepEqual(vistas, [], "medir espera al fotograma");
  cuadro();
  elementos.a.arriba = -800;
  elementos.b.arriba = 60;
  oyentes.scroll();
  oyentes.scroll();
  oyentes.resize();
  assert.equal(cuadros.size, 1);
  cuadro();
  observadores[0].alCambiar();
  cuadro();
  assert.deepEqual(vistas, ["a", "b", "b"]);
  assert.deepEqual(opciones.scroll, { capture: true, passive: true });
});

test("seguirSecciones: al detenerse quita los oyentes, desconecta el observador y cancela lo pendiente", () => {
  const { oyentes, cuadros, observadores } = entorno({ a: { arriba: 100 } });
  const seguidor = seguirSecciones(["a"], 72, () => assert.fail("no debe medir después de detenerse"));
  assert.equal(observadores[0].activo, true);
  seguidor.detener();
  assert.deepEqual(oyentes, {});
  assert.equal(observadores[0].activo, false);
  assert.equal(cuadros.size, 0);
});

/** Arranca el seguimiento, mide una vez y devuelve las secciones que avisa después. */
function seguir(ids, mundo) {
  const vistas = [];
  const seguidor = seguirSecciones(ids, 72, (id) => vistas.push(id));
  mundo.cuadro();
  return { seguidor, vistas };
}

test("seguirSecciones: el final de la página marca la última, pero no sin haber desplazado", () => {
  const elementos = { a: { arriba: 100 }, b: { arriba: 700 } };
  for (const [scrollY, total, esperada] of [[2200, 3000, "b"], [2100, 3000, "a"], [0, 800, "a"]]) {
    const { seguidor, vistas } = seguir(["a", "b"], entorno(elementos, { scrollY, total }));
    seguidor.detener();
    assert.deepEqual(vistas, [esperada], `scrollY ${scrollY} de ${total}`);
  }
});

test("seguirSecciones: mientras dura el salto no recalcula, y al final de la página se queda la elegida", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const mundo = entorno({ a: { arriba: -900 }, b: { arriba: 300 }, c: { arriba: 600 } });
  const { seguidor, vistas } = seguir(["a", "b", "c"], mundo);
  vistas.length = 0;
  seguidor.elegir("b");
  mundo.ventana.scrollY = 2200;
  for (let i = 0; i < 4; i++) {
    mock.timers.tick(REPOSO_SALTO - 1);
    mundo.oyentes.scroll();
    mundo.oyentes.resize();
    mundo.cuadro();
  }
  assert.deepEqual(vistas, ["b"]);
  mock.timers.tick(REPOSO_SALTO);
  mundo.cuadro();
  assert.deepEqual(vistas, ["b", "b"]);
  // Al dejar el final se olvida la elegida: de vuelta abajo, gana la última.
  mundo.ventana.scrollY = 1000;
  mundo.oyentes.scroll();
  mundo.cuadro();
  mundo.ventana.scrollY = 2200;
  mundo.oyentes.scroll();
  mundo.cuadro();
  assert.deepEqual(vistas, ["b", "b", "a", "c"]);
  seguidor.detener();
});

test("seguirSecciones: si el salto se interrumpe, al reposar se mide sin esperar otro desplazamiento", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const mundo = entorno({ a: { arriba: -900 }, b: { arriba: 30 }, c: { arriba: 600 } }, { scrollY: 900 });
  const { seguidor, vistas } = seguir(["a", "b", "c"], mundo);
  vistas.length = 0;
  seguidor.elegir("c");
  mock.timers.tick(REPOSO_SALTO);
  mundo.cuadro();
  assert.deepEqual(vistas, ["c", "b"]);
  seguidor.detener();
});

test("saltarASeccion: desplaza y pasa el foco sin volver a desplazar; con «reducir movimiento» no anima", () => {
  for (const [reducido, behavior] of [[false, "smooth"], [true, "auto"]]) {
    const { llamadas, nodos } = entorno({ a: { arriba: 0 } }, { reducido });
    saltarASeccion(nodos.a, 72);
    assert.deepEqual(llamadas, [["scroll", "a", { behavior, block: "start" }], ["foco", "a", { preventScroll: true }]]);
    assert.equal(nodos.a.style.scrollMarginTop, "72px");
    assert.equal(nodos.a.atributos.get("tabindex"), "-1");
  }
});

test("saltarASeccion: respeta el `scroll-margin-top` y el `tabindex` que la sección ya tenga", () => {
  const { nodos } = entorno({ a: { arriba: 0, margen: "96px" } });
  nodos.a.setAttribute("tabindex", "0");
  saltarASeccion(nodos.a, 72);
  assert.equal(nodos.a.style.scrollMarginTop, undefined);
  assert.equal(nodos.a.atributos.get("tabindex"), "0");
});

const SECCIONES = [{ id: "datos", titulo: "Datos" }, { id: "ítems 1", titulo: "Ítems", nivel: 2 }];

test("IndiceSecciones: una navegación con nombre, enlaces a cada id y la primera como actual", () => {
  const html = renderToStaticMarkup(h(IndiceSecciones, { secciones: SECCIONES }));
  const [, idTitulo] = html.match(/<nav [^>]*aria-labelledby="([^"]+)"/);
  assert.match(html, new RegExp(`<p id="${idTitulo}"[^>]*>En esta página</p>`));
  assert.deepEqual([...html.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]), ["#datos", "#%C3%ADtems%201"]);
  assert.equal(html.match(/aria-current="location"/g).length, 1);
  assert.match(html, /href="#datos" aria-current="location"/);
  assert.match(renderToStaticMarkup(h(IndiceSecciones, { secciones: SECCIONES, etiqueta: "On this page" })), />On this page<\/p>/);
  assert.doesNotMatch(renderToStaticMarkup(h(IndiceSecciones, { secciones: [] })), /<a /);
});

test("dentro de `Shell` el índice se queda pegado: `main` deja de ser contenedor de scroll solo en las páginas que lo tienen", async () => {
  assert.match(renderToStaticMarkup(h(IndiceSecciones, { secciones: SECCIONES })), /<nav data-slot="indice-secciones"/);
  const shell = readFileSync(fileURLToPath(new URL("../../src/components/nav/shell.tsx", import.meta.url)), "utf8");
  assert.match(shell, /<main className="[^"]*overflow-x-auto[^"]* md:has-data-\[slot=indice-secciones\]:overflow-x-visible/);
});

test("IndiceSecciones: el tope de alto y su scroll valen solo desde `md`", () => {
  const html = renderToStaticMarkup(h(IndiceSecciones, { secciones: SECCIONES, margenSuperior: 96 }));
  const [, clases, estilo] = html.match(/<nav [^>]*class="([^"]*)" style="([^"]*)"/);
  assert.ok(clases.split(" ").includes("md:max-h-[calc(100dvh-var(--indice-margen))]"));
  assert.ok(clases.split(" ").includes("md:overflow-y-auto"));
  assert.equal(estilo, "top:96px;--indice-margen:96px");
});

test("IndiceSecciones: el efecto sigue las secciones, el clic fija la elegida y al desmontar se deja de escuchar", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const mundo = entorno({ datos: { arriba: 0 }, "ítems 1": { arriba: 500 } });
  const marcadas = [];
  const efectos = [];
  const arbol = montarEnCliente(IndiceSecciones, { secciones: SECCIONES }, { useState: () => [null, (id) => marcadas.push(id)], useEffect: (f) => efectos.push(f) });
  const [limpiar] = efectos.map((f) => f());
  mundo.cuadro();
  arbol.props.children[1].props.children[1].props.children.props.onClick({ button: 0, preventDefault: () => {} });
  mundo.oyentes.scroll();
  mundo.cuadro();
  assert.deepEqual(marcadas, ["datos", "ítems 1"], "tras el clic, el desplazamiento del salto no cambia la marca");
  limpiar();
  assert.deepEqual(mundo.oyentes, {});
});

/** Hace clic en el enlace `i` del componente montado y devuelve lo que pasó. */
function clic(i, extra = {}, secciones = SECCIONES) {
  const arbol = montarEnCliente(IndiceSecciones, { secciones });
  const enlace = arbol.props.children[1].props.children[i].props.children;
  let prevenido = false;
  enlace.props.onClick({ button: 0, preventDefault: () => (prevenido = true), ...extra });
  return prevenido;
}

test("IndiceSecciones: el clic salta a la sección, le pasa el foco y deja su #id en la URL", () => {
  const { llamadas } = entorno({ datos: { arriba: 0 }, "ítems 1": { arriba: 500 } });
  assert.equal(clic(1), true);
  assert.deepEqual(llamadas.map((l) => [l[0], l[1]]), [["scroll", "ítems 1"], ["foco", "ítems 1"], ["url", "#%C3%ADtems%201"]]);
});

test("IndiceSecciones: con ⌘ o si la sección no existe, el enlace hace lo de siempre", () => {
  const { llamadas } = entorno({ datos: { arriba: 0 } });
  assert.equal(clic(0, { metaKey: true }), false);
  assert.equal(clic(1), false);
  assert.deepEqual(llamadas, []);
});
