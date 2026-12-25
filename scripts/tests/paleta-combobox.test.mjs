// `Paleta` como combobox (#293): el foco no sale del buscador y las opciones se eligen con las flechas. El portal del diálogo no se pinta en el
// servidor, así que se pinta de verdad lo de dentro (el `Autocomplete` en línea) y lo que solo pasa en el cliente se mira en el árbol.
// `aria-activedescendant` y `aria-controls` los pone base-ui al hidratar: se comprueban en el navegador (#69).
import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";
import { instanciaEnCliente } from "./montar-en-cliente.mjs";

const { Paleta } = await cargarTsx("components/navegacion/paleta");
const { OPCION_FORZADA } = await cargarTsx("lib/estilos");

const COMANDOS = [
  { id: "inicio", label: "Inicio" },
  { id: "doc", label: "Documentos", detalle: "/documentos", grupo: "Ir a" },
  { id: "ser", label: "Series", grupo: "Ir a" },
  { id: "nuevo", label: "Nuevo documento", grupo: "Acciones" },
];

const buscar = (n, cumple) => {
  if (Array.isArray(n)) return n.reduce((hallado, hijo) => hallado ?? buscar(hijo, cumple), undefined);
  if (!n?.props) return undefined;
  return cumple(n) ? n : buscar(n.props.children, cumple);
};

/** Una paleta abierta: cada `ver()` es un render de la misma instancia. */
function abierta() {
  const estado = [];
  const refs = [];
  const ejecutados = [];
  let e = 0;
  let r = 0;
  const instancia = instanciaEnCliente(Paleta, {
    // Lo que `useRouter` lee del contexto.
    useContext: () => ({ push: () => {}, parentRenderTree: { data: {} } }),
    useMemo: (f) => f(),
    useState: (v) => {
      const i = e++;
      if (!(i in estado)) estado[i] = v;
      return [estado[i], (n) => (estado[i] = n)];
    },
    useRef: (v) => (refs[r++] ??= { current: v }),
  });
  const comandos = COMANDOS.map((c) => ({ ...c, onSelect: () => ejecutados.push(c.id) }));
  const ver = () => {
    e = r = 0;
    const arbol = instancia({ comandos, open: true, onOpenChange: () => {} }).salida;
    const raiz = buscar(arbol, (n) => n.props.inline);
    return {
      raiz,
      contenido: buscar(arbol, (n) => n.props.onMouseUp),
      entrada: buscar(arbol, (n) => n.props.autoFocus),
      marcado: () => renderToStaticMarkup(raiz),
    };
  };
  return { ver, ejecutados, refs };
}

const etiquetas = (marcado, rol) => [...marcado.matchAll(new RegExp(`<[a-z]+ [^>]*role="${rol}"[^>]*>`, "g"))].map((m) => m[0]);

test("el buscador es un combobox con su nombre, y la lista tiene id y nombre", () => {
  const marcado = abierta().ver().marcado();
  const [combobox] = etiquetas(marcado, "combobox");
  assert.ok(combobox?.startsWith("<input"), marcado);
  for (const atributo of ['aria-expanded="true"', 'aria-autocomplete="list"', 'aria-label="Buscar o ejecutar…"']) assert.ok(combobox.includes(atributo), atributo);
  const [lista] = etiquetas(marcado, "listbox");
  assert.match(lista, / id="[^"]+"/);
  assert.match(lista, /aria-label="Paleta de comandos"/);
});

test("ninguna opción entra en el orden de Tab, y todas llevan `aria-selected` y el contorno forzado", () => {
  const opciones = etiquetas(abierta().ver().marcado(), "option");
  assert.equal(opciones.length, 4);
  for (const o of opciones) {
    assert.doesNotMatch(o, /tabindex="(?!-1)/);
    assert.ok(!o.startsWith("<button"), "un botón entraría en el orden de Tab");
    assert.match(o, /aria-selected="(true|false)"/);
    const clases = o.match(/class="([^"]*)"/)[1].split(" ");
    for (const c of [...OPCION_FORZADA.split(" "), "data-highlighted:bg-accent/70"]) assert.ok(clases.includes(c), c);
  }
});

test("los comandos de un grupo van en un `group` con su rótulo; los sueltos, sin grupo", () => {
  const marcado = abierta().ver().marcado();
  assert.equal(etiquetas(marcado, "group").length, 2);
  for (const rotulo of ["Ir a", "Acciones"]) assert.ok(marcado.includes(`>${rotulo}</div>`), rotulo);
});

test("la activa va sola a la primera y se detiene en los extremos", () => {
  const { raiz } = abierta().ver();
  assert.equal(raiz.props.autoHighlight, "always");
  assert.equal(raiz.props.loopFocus, false);
  assert.equal(raiz.props.keepHighlight, true);
});

test("sin resultados no hay opciones y el texto se anuncia en una región siempre montada", () => {
  const p = abierta();
  assert.match(etiquetas(p.ver().marcado(), "status")[0], /aria-live="polite"/);
  assert.match(p.ver().marcado(), /role="status"[^>]*><\/div>/);
  p.ver().raiz.props.onValueChange("zzz", { reason: "input-change" });
  const marcado = p.ver().marcado();
  assert.equal(etiquetas(marcado, "option").length, 0);
  assert.match(marcado, /role="status"[^>]*><p[^>]*>Sin resultados para «zzz»<\/p>/);
});

test("elegir un comando lo ejecuta sin escribirlo en el buscador", () => {
  const p = abierta();
  p.ver().raiz.props.onValueChange("seri", { reason: "input-change" });
  p.ver().raiz.props.onValueChange("Series", { reason: "item-press" });
  assert.equal(p.ver().raiz.props.value, "seri");
  const item = buscar(p.ver().raiz, (n) => typeof n.props.children === "function").props.children({ items: [COMANDOS[2]] });
  const opcion = buscar(item, (n) => typeof n.props.children === "function").props.children;
  opcion({ ...COMANDOS[2], onSelect: () => p.ejecutados.push("ser") }).props.onClick();
  assert.deepEqual(p.ejecutados, ["ser"]);
});

/** El diálogo abierto, con un buscador de mentira que cuenta las veces que recibe el foco. */
function conBuscador() {
  const { contenido, entrada } = abierta().ver();
  const input = { focos: 0, focus: () => input.focos++ };
  entrada.props.ref.current = input;
  return { contenido, input };
}

// Arrastrar sobre un texto del diálogo lo tiene que dejar seleccionado: enfocar el buscador borraría la selección.
test("al soltar el puntero el foco vuelve al buscador, salvo que haya texto seleccionado", (t) => {
  t.after(() => delete globalThis.window);
  const { contenido, input } = conBuscador();
  assert.equal(contenido.props.onFocus, undefined, "al recibir el foco no se devuelve: cortaría la selección al empezarla");
  assert.equal(contenido.props.onMouseDown, undefined);
  globalThis.window = { getSelection: () => ({ isCollapsed: false }) };
  contenido.props.onMouseUp();
  assert.equal(input.focos, 0);
  globalThis.window = { getSelection: () => ({ isCollapsed: true }) };
  contenido.props.onMouseUp();
  assert.equal(input.focos, 1);
});

test("una tecla fuera del buscador lo vuelve a enfocar, sin pisar el atajo de copiar", () => {
  const { contenido, input } = conBuscador();
  const tecla = (key, mas = {}) => contenido.props.onKeyDown({ target: {}, key, ...mas });
  tecla("c", { metaKey: true });
  tecla("c", { ctrlKey: true });
  for (const k of ["Control", "Meta", "Shift", "Alt"]) tecla(k);
  tecla("a", { target: input });
  assert.equal(input.focos, 0);
  tecla("a");
  assert.equal(input.focos, 1);
});
