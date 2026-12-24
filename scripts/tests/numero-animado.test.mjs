// `NumeroAnimado` (#136) sin DOM: se llama al componente con `instanciaEnCliente` y se le da un nodo de mentira.
import assert from "node:assert/strict";
import { test } from "node:test";

// Sin esto Motion no tiene reloj en Node y la cuenta no avanza.
globalThis.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 8);

const { hasReducedMotionListener, prefersReducedMotion } = await import("motion-dom");
const React = (await import("react")).default;
const { renderToStaticMarkup } = await import("react-dom/server");
const { cargarTsx } = await import("./cargar-tsx.mjs");
const { instanciaEnCliente } = await import("./montar-en-cliente.mjs");
const { NumeroAnimado } = await cargarTsx("components/patrones/numero-animado");

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const DURA = 1100; // la cuenta dura 800 ms
const numero = (texto) => Number(texto.replaceAll(",", "").replace(/[^\d.-]/g, ""));

/**
 * Una instancia montada: cada render hace lo que hace React, en su orden: escribe el texto, corre los efectos de layout, **pinta** y corre los
 * pasivos. `pintado` es lo que enseña el primer fotograma: con `useEffect` en vez de `useLayoutEffect` sería el valor nuevo, antes de
 * volver al de partida para contar.
 */
function montar(props, { reducir = false } = {}) {
  hasReducedMotionListener.current = true;
  prefersReducedMotion.current = reducir;
  const escrito = [];
  const nodo = {
    set textContent(t) {
      escrito.push(t);
    },
    get textContent() {
      return escrito.at(-1) ?? "";
    },
  };
  const render = instanciaEnCliente(NumeroAnimado);
  const hechos = [];
  const correr = (efectos, clave) =>
    efectos.forEach(({ f, deps }, n) => {
      const k = `${clave}${n}`;
      if (hechos[k] && !deps.some((d, x) => !Object.is(d, hechos[k].deps[x]))) return;
      hechos[k]?.limpiar?.();
      hechos[k] = { deps, limpiar: f() };
    });
  const pintar = (p) => {
    const { salida, layout, pasivos } = render(p);
    const [lector, visible] = salida.props.children;
    visible.props.ref.current = nodo;
    nodo.textContent = visible.props.children; // React escribe el texto antes de los efectos
    assert.equal(visible.props.children, lector.props.children);
    correr(layout, "layout");
    const pintado = nodo.textContent;
    const sincrono = escrito.length;
    correr(pasivos, "pasivo");
    return { pintado, sincrono };
  };
  const primero = pintar(props);
  return {
    nodo,
    escrito,
    pintado: primero.pintado,
    /** Aplica props nuevas. `visible()` es lo que se ve desde el primer fotograma, sin lo que React y la limpieza dejan antes de pintar. */
    actualizar(p) {
      const { pintado, sincrono } = pintar(p);
      return { pintado, visible: () => [pintado, ...escrito.slice(sincrono)] };
    },
    desmontar: () => Object.values(hechos).forEach((e) => e.limpiar?.()),
  };
}

test("al montar cuenta desde 0 hasta el valor", async () => {
  const c = montar({ valor: 1200 });
  assert.equal(c.pintado, "0");
  await espera(300);
  assert.ok(numero(c.nodo.textContent) > 0 && numero(c.nodo.textContent) < 1200, c.nodo.textContent);
  await espera(DURA);
  assert.equal(c.nodo.textContent, "1,200");
});

test("al cambiar el valor cuenta desde el mostrado, sin bajar de él ni enseñar antes el nuevo", async () => {
  const c = montar({ valor: 1200 });
  await espera(DURA);
  const cambio = c.actualizar({ valor: 1250 });
  assert.equal(cambio.pintado, "1,200", "el primer fotograma no enseña el valor nuevo");
  await espera(DURA);
  const vistos = cambio.visible().map(numero);
  assert.ok(vistos.length > 3, "cuenta");
  assert.ok(vistos.every((v, i) => v >= 1200 && v <= 1250 && (i === 0 || v >= vistos[i - 1])), vistos.join());
  assert.equal(c.nodo.textContent, "1,250");
  // Y hacia abajo.
  const bajada = c.actualizar({ valor: 1100 });
  assert.equal(bajada.pintado, "1,250");
  await espera(DURA);
  assert.ok(bajada.visible().map(numero).every((v) => v <= 1250 && v >= 1100));
  assert.equal(c.nodo.textContent, "1,100");
});

test("un cambio a mitad de cuenta sigue desde el número que se ve", async () => {
  const c = montar({ valor: 1000 });
  await espera(150);
  const visto = numero(c.nodo.textContent);
  assert.ok(visto > 0 && visto < 1000);
  c.actualizar({ valor: 2000 });
  const partida = numero(c.nodo.textContent);
  assert.ok(partida >= visto && partida < 1000, `${visto} -> ${partida}`);
  await espera(DURA);
  assert.equal(c.nodo.textContent, "2,000");
});

test("con «reducir movimiento» ningún cambio anima: se ve el valor nuevo", async () => {
  const c = montar({ valor: 1200, sufijo: " und" }, { reducir: true });
  assert.equal(c.nodo.textContent, "1,200 und");
  const cambio = c.actualizar({ valor: 1250, sufijo: " und" });
  assert.equal(c.nodo.textContent, "1,250 und");
  await espera(200);
  assert.deepEqual(cambio.visible(), ["1,250 und"]);
});

test("una cuenta cortada deja el valor final", async () => {
  const c = montar({ valor: 500 });
  await espera(100);
  c.desmontar();
  assert.equal(c.nodo.textContent, "500");
  const n = c.escrito.length;
  await espera(200);
  assert.equal(c.escrito.length, n, "la cuenta no sigue");
});

test("un valor que no es un número no estropea las cuentas siguientes", async () => {
  const c = montar({ valor: Number.NaN });
  assert.equal(c.nodo.textContent, "NaN");
  c.actualizar({ valor: 40 });
  assert.equal(c.nodo.textContent, "0");
  await espera(DURA);
  assert.equal(c.nodo.textContent, "40");
});

test("el HTML del servidor trae el valor final", () => {
  const html = renderToStaticMarkup(React.createElement(NumeroAnimado, { valor: 1200, prefijo: "S/ " }));
  assert.equal(html, '<span><span class="sr-only">S/ 1,200</span><span aria-hidden="true" class="tabular-nums">S/ 1,200</span></span>');
});
