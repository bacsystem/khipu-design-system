// `ConfirmacionEnLinea` (#279): el foco sigue a la persona al abrir, cancelar y confirmar. Sin DOM (#69): la tabla de destinos es una función
// pura, y el componente se llama con los hooks resueltos y se le dan botones de mentira.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";
import { montarEnCliente } from "./montar-en-cliente.mjs";

const { destinoFocoConfirmacion } = await cargarTsx("lib/foco-confirmacion");
const { ConfirmacionEnLinea } = await cargarTsx("components/patrones/confirmacion-en-linea");

afterEach(() => {
  delete globalThis.document;
  delete globalThis.requestAnimationFrame;
});

test("destinoFocoConfirmacion: la tabla de decisión", () => {
  const casos = [];
  for (const focoDentro of [true, false]) for (const montado of [true, false]) for (const hayDestinoExterno of [true, false]) casos.push({ focoDentro, montado, hayDestinoExterno });
  for (const c of casos) {
    const d = (evento) => destinoFocoConfirmacion(evento, c);
    const dice = JSON.stringify(c);
    assert.equal(d("abrir"), "cancelar", dice);
    assert.equal(d("cancelar"), c.focoDentro ? "disparador" : "ninguno", dice);
    assert.equal(d("error"), c.focoDentro ? "confirmar" : "ninguno", dice);
    assert.equal(d("exito"), !c.focoDentro ? "ninguno" : c.montado ? "disparador" : c.hayDestinoExterno ? "externo" : "ninguno", dice);
  }
});

/** Una instancia montada: conserva estado y refs entre renders, como React, y devuelve el árbol de cada render. */
function instancia(props) {
  const estados = [];
  const refs = [];
  const efectos = [];
  const contenedor = { current: null };
  let vivo = true;
  const acciones = [];
  let pendiente = false;
  const render = () => {
    let e = 0;
    let r = 0;
    const arbol = montarEnCliente(ConfirmacionEnLinea, { etiqueta: "Revocar", pregunta: "¿Seguro?", confirmar: "Sí", ...props }, {
      useState: (v) => {
        const i = e++;
        if (!(i in estados)) estados[i] = v;
        return [estados[i], (n) => (estados[i] = n)];
      },
      useRef: (v) => (refs[r++] ??= { current: v }),
      useLayoutEffect: (f) => efectos.length || efectos.push(f),
      useTransition: () => [pendiente, (f) => acciones.push(f())],
    });
    const nodos = [];
    const recorrer = (n) => {
      if (Array.isArray(n)) n.forEach(recorrer);
      else if (n?.props) {
        nodos.push(n);
        recorrer(n.props.children);
      }
    };
    recorrer(arbol);
    // El contenedor de mentira tiene dentro todo lo que no esté marcado `fuera`.
    Object.assign(contenedor, arbol.props.ref);
    if (vivo) arbol.props.ref.current = { contains: (el) => Boolean(el) && el !== document.body && !el.fuera };
    const botones = nodos.filter((n) => n.type === "button");
    const texto = (n) => [n.props.children].flat().filter((c) => typeof c === "string").join("");
    return { nodos, contenedor: arbol, boton: (t) => botones.find((b) => texto(b) === t), alerta: nodos.find((n) => n.props.role === "alert") };
  };
  // Como React: corre la limpieza con el nodo aún puesto y después suelta la `ref`.
  const montar = () => {
    const nodo = render().contenedor.props.ref;
    const limpiar = efectos[0]();
    return () => {
      const dentro = nodo.current.contains(document.activeElement);
      limpiar();
      // Lo que hace el navegador al quitar el nodo que tenía el foco.
      if (dentro) document.activeElement = document.body;
      vivo = false;
      nodo.current = null;
    };
  };
  return { render, montar, acciones, ponerPendiente: (v) => (pendiente = v) };
}

/** Un documento con el foco en `activo` y un botón de mentira que anota si lo recibe. */
function entorno() {
  const cuadros = [];
  globalThis.document = { body: {}, activeElement: null };
  globalThis.requestAnimationFrame = (f) => cuadros.push(f);
  const elemento = () => {
    const el = { focos: 0, focus: () => (el.focos++, (document.activeElement = el)) };
    return el;
  };
  return { elemento, cuadro: () => cuadros.splice(0).forEach((f) => f()) };
}

/** El `ref` de un botón o de un elemento llega en `props.ref` (React 19). */
const montarRef = (nodo, el) => nodo.props.ref(el);
const clic = (nodo) => nodo.props.onClick();

test("al abrir, el foco va a «Cancelar»; al cancelar, vuelve al disparador; al montarse no toma el foco", () => {
  const { elemento } = entorno();
  const c = instancia({ onConfirmar: async () => null });
  const disparador = elemento();
  montarRef(c.render().boton("Revocar"), disparador);
  assert.equal(disparador.focos, 0);
  clic(c.render().boton("Revocar"));
  const cancelar = elemento();
  montarRef(c.render().boton("Cancelar"), cancelar);
  assert.equal(cancelar.focos, 1);
  clic(c.render().boton("Cancelar"));
  const deVuelta = elemento();
  montarRef(c.render().boton("Revocar"), deVuelta);
  assert.equal(deVuelta.focos, 1);
});

async function confirmarCon(props, { antes } = {}) {
  const mundo = entorno();
  const c = instancia(props);
  clic(c.render().boton("Revocar"));
  clic(c.render().boton("Sí"));
  antes?.(c, mundo);
  await Promise.all(c.acciones);
  return { c, mundo };
}

test("con éxito y el componente montado, el foco vuelve al disparador", async () => {
  const { c, mundo } = await confirmarCon({ onConfirmar: async () => null });
  const disparador = mundo.elemento();
  montarRef(c.render().boton("Revocar"), disparador);
  assert.equal(disparador.focos, 1);
});

// El consumidor puede quitar el componente antes de que `onConfirmar` resuelva, o mucho después (una revalidación).
for (const cuando of ["antes", "después"]) {
  test(`desmontado ${cuando} de resolver, el foco va a lo que diga \`focoTrasConfirmar\``, async () => {
    const mundo = entorno();
    const destino = mundo.elemento();
    let resolver;
    const c = instancia({ onConfirmar: () => new Promise((r) => (resolver = r)), focoTrasConfirmar: () => destino });
    const desmontar = c.montar();
    clic(c.render().boton("Revocar"));
    clic(c.render().boton("Sí"));
    if (cuando === "antes") desmontar();
    resolver(null);
    await Promise.all(c.acciones);
    mundo.cuadro();
    if (cuando === "después") {
      assert.equal(destino.focos, 0);
      // El foco está dentro (en el disparador) cuando la fila se va.
      mundo.elemento().focus();
      desmontar();
      mundo.cuadro();
    }
    assert.equal(destino.focos, 1);
  });

  test(`si la persona llevó el foco a otra parte, desmontado ${cuando} de resolver no se le quita`, async () => {
    const mundo = entorno();
    const fuera = Object.assign(mundo.elemento(), { fuera: true });
    const destino = mundo.elemento();
    let resolver;
    const c = instancia({ onConfirmar: () => new Promise((r) => (resolver = r)), focoTrasConfirmar: () => destino });
    const desmontar = c.montar();
    clic(c.render().boton("Revocar"));
    clic(c.render().boton("Sí"));
    fuera.focus();
    if (cuando === "antes") desmontar();
    resolver(null);
    await Promise.all(c.acciones);
    if (cuando === "después") desmontar();
    mundo.cuadro();
    assert.equal(destino.focos, 0);
  });
}

test("desmontado mucho después, sin el foco dentro, no se mueve nada", async () => {
  const mundo = entorno();
  const destino = mundo.elemento();
  const c = instancia({ onConfirmar: async () => null, focoTrasConfirmar: () => destino });
  const desmontar = c.montar();
  clic(c.render().boton("Revocar"));
  clic(c.render().boton("Sí"));
  await Promise.all(c.acciones);
  document.activeElement = document.body;
  desmontar();
  mundo.cuadro();
  assert.equal(destino.focos, 0);
});

/** Confirma con el componente aún montado y el foco dentro. */
async function confirmadoYMontado() {
  const mundo = entorno();
  const destino = mundo.elemento();
  const c = instancia({ onConfirmar: async () => null, focoTrasConfirmar: () => destino });
  const desmontar = c.montar();
  clic(c.render().boton("Revocar"));
  clic(c.render().boton("Sí"));
  await Promise.all(c.acciones);
  mundo.elemento().focus();
  return { mundo, destino, c, desmontar };
}

test("si la persona se va entre que la fila desaparece y el siguiente frame, no se le quita", async () => {
  const { mundo, destino, desmontar } = await confirmadoYMontado();
  desmontar();
  mundo.elemento().focus();
  mundo.cuadro();
  assert.equal(destino.focos, 0);
});

test("volver a abrir olvida la confirmación anterior", async () => {
  const { mundo, destino, c, desmontar } = await confirmadoYMontado();
  clic(c.render().boton("Revocar"));
  desmontar();
  mundo.cuadro();
  assert.equal(destino.focos, 0);
});

test("sigue armado hasta la siguiente apertura: un desmontaje posterior llama a la función, que dice el destino de ese momento", async () => {
  const mundo = entorno();
  const alConfirmar = mundo.elemento();
  const alQuitar = mundo.elemento();
  let actual = alConfirmar;
  const c = instancia({ onConfirmar: async () => null, focoTrasConfirmar: () => actual });
  const desmontar = c.montar();
  clic(c.render().boton("Revocar"));
  clic(c.render().boton("Sí"));
  await Promise.all(c.acciones);
  mundo.cuadro();
  actual = alQuitar;
  mundo.elemento().focus();
  desmontar();
  mundo.cuadro();
  assert.deepEqual([alConfirmar.focos, alQuitar.focos], [0, 1]);
});

test("desmontado sin haber confirmado no llama a `focoTrasConfirmar`", () => {
  const mundo = entorno();
  const destino = mundo.elemento();
  const c = instancia({ onConfirmar: async () => null, focoTrasConfirmar: () => destino });
  const desmontar = c.montar();
  clic(c.render().boton("Revocar"));
  desmontar();
  mundo.cuadro();
  assert.equal(destino.focos, 0);
});

test("pendiente: sin `disabled`, con `aria-disabled` y `aria-busy`; un segundo clic no repite la acción ni se puede cancelar", () => {
  entorno();
  let veces = 0;
  const c = instancia({ onConfirmar: () => (veces++, new Promise(() => {})) });
  clic(c.render().boton("Revocar"));
  clic(c.render().boton("Sí"));
  clic(c.render().boton("Sí"));
  clic(c.render().boton("Cancelar"));
  assert.equal(veces, 1);
  c.ponerPendiente(true);
  const r = c.render();
  for (const t of ["Sí", "Cancelar"]) {
    assert.equal(r.boton(t).props.disabled, undefined, t);
    assert.equal(r.boton(t).props["aria-disabled"], true, t);
    // Se ve como deshabilitado: atenuado, sin cambiar de fondo al pasar el mouse y sin encogerse al pulsarlo.
    const clases = r.boton(t).props.className.split(" ");
    const fondo = t === "Sí" ? "aria-disabled:hover:bg-destructive!" : "aria-disabled:hover:bg-card!";
    for (const clase of ["aria-disabled:opacity-60", "aria-disabled:cursor-not-allowed", "aria-disabled:active:scale-100", fondo]) assert.ok(clases.includes(clase), `${t}: ${clase}`);
  }
  assert.ok(r.nodos.some((n) => n.props["aria-busy"] === true));
});

test("la pregunta describe los dos botones y el error se anuncia en una región siempre montada", async () => {
  const { c } = await confirmarCon({ onConfirmar: async () => "No se pudo" });
  const r = c.render();
  const pregunta = r.nodos.find((n) => n.props.children === "¿Seguro?").props.id;
  assert.ok(pregunta);
  assert.equal(r.boton("Cancelar").props["aria-describedby"], pregunta);
  assert.equal(r.boton("Sí").props["aria-describedby"], `${pregunta} ${r.alerta.props.id}`);
  assert.equal(r.alerta.props.children, "No se pudo");
  // Sin error la región sigue ahí, vacía.
  assert.match(renderToStaticMarkup(h(ConfirmacionEnLinea, { etiqueta: "R", pregunta: "¿?", confirmar: "S", onConfirmar: async () => null })), /<p[^>]*role="alert"[^>]*><\/p>/);
});
