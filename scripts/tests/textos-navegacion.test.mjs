// #44: los textos de la paleta ⌘K, los selectores de apariencia y los ítems «próximamente» se pueden traducir; sin props, el castellano de siempre.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";
import { montarEnCliente } from "./montar-en-cliente.mjs";

const { AparienciaProvider } = await cargarTsx("components/apariencia");
const { SelectorApariencia } = await cargarTsx("components/nav/selector-apariencia");
const { SidebarNav } = await cargarTsx("components/nav/sidebar-nav");
const { BarraInferior } = await cargarTsx("components/nav/barra-inferior");
const { Paleta } = await cargarTsx("components/navegacion/paleta");

const pendiente = { label: "Reportes", icon: () => null };

const rotulos = (props) => {
  const marcado = renderToStaticMarkup(h(AparienciaProvider, null, h(SelectorApariencia, props)));
  return {
    visibles: [...marcado.matchAll(/<span class="[^"]*">(Paleta|Tono oscuro|Tipografía|Palette|Dark tone|Font)<\/span>/g)].map((m) => m[1]),
    grupos: [...marcado.matchAll(/role="radiogroup" aria-label="([^"]*)"/g)].map((m) => m[1]),
  };
};

test("SelectorApariencia: `textos` cambia los rótulos visibles y el nombre de cada grupo", () => {
  assert.deepEqual(rotulos({}), {
    visibles: ["Paleta", "Tono oscuro", "Tipografía"],
    grupos: ["Paleta de color", "Tono del modo oscuro", "Tipografía"],
  });
  const textos = { paleta: "Palette", tonoOscuro: "Dark tone", tipografia: "Font", paletaColor: "Color palette", tonoModoOscuro: "Dark mode tone", tipografiaFuente: "Typeface" };
  assert.deepEqual(rotulos({ textos }), { visibles: ["Palette", "Dark tone", "Font"], grupos: ["Color palette", "Dark mode tone", "Typeface"] });
  // Con solo uno, el resto sigue en castellano.
  assert.deepEqual(rotulos({ textos: { paleta: "Palette" } }), {
    visibles: ["Palette", "Tono oscuro", "Tipografía"],
    grupos: ["Paleta de color", "Tono del modo oscuro", "Tipografía"],
  });
});

test("SidebarNav: un ítem sin `href` dice «próximamente» y «Pronto», y `textos` los traduce", () => {
  const pintar = (textos, item = pendiente) => renderToStaticMarkup(h(SidebarNav, { grupos: [{ titulo: "G", items: [item] }], textos }));
  assert.match(pintar(), /title="Reportes: próximamente"/);
  assert.match(pintar(), />Pronto</);
  const traducido = pintar({ proximamente: "{item}: coming soon", pronto: "Soon" });
  assert.match(traducido, /title="Reportes: coming soon"/);
  assert.match(traducido, />Soon</);
  // Con solo uno, el otro sigue en castellano.
  const parcial = pintar({ pronto: "Soon" });
  assert.match(parcial, />Soon</);
  assert.match(parcial, /title="Reportes: próximamente"/);
  // Lo que pone el propio ítem manda, y un nombre con `$&` sale tal cual.
  const propio = pintar({ pronto: "Soon" }, { ...pendiente, title: "Llega en mayo", pendiente: "Mayo" });
  assert.match(propio, /title="Llega en mayo"/);
  assert.match(propio, />Mayo</);
  assert.match(pintar(undefined, { ...pendiente, label: "A$&B" }), /title="A\$&amp;B: próximamente"/);
});

test("BarraInferior: `etiquetaProximamente` traduce el título del ítem sin `href`", () => {
  const pintar = (props) => renderToStaticMarkup(h(BarraInferior, { items: [pendiente], ...props }));
  assert.match(pintar({}), /title="Reportes: próximamente"/);
  assert.match(pintar({ etiquetaProximamente: "{item}: coming soon" }), /title="Reportes: coming soon"/);
});

// El contenido del diálogo va en un portal, que el render de servidor no pinta, y la búsqueda es estado: se monta llamando al componente.
function textosDePaleta(props, busqueda) {
  const arbol = montarEnCliente(Paleta, { comandos: [], ...props }, {
    useContext: () => ({ parentRenderTree: { data: {} } }), // lo que lee useRouter
    useState: (v) => [v === "" ? busqueda : v, () => {}],
    useMemo: (calcular) => calcular(),
  });
  const textos = [];
  const recorrer = (nodo) => {
    if (typeof nodo === "string") textos.push(nodo);
    else if (Array.isArray(nodo)) nodo.forEach(recorrer);
    else if (nodo?.props) recorrer(nodo.props.children);
  };
  recorrer(arbol);
  return textos.join("");
}

test("Paleta: `etiqueta` nombra el diálogo y `textoSinResultados` repite lo buscado", () => {
  assert.match(textosDePaleta({}, "zz"), /^Paleta de comandos.*Sin resultados para «zz»$/);
  assert.match(textosDePaleta({ etiqueta: "Command palette", textoSinResultados: "Nothing for “{busqueda}”" }, "a$&b"), /^Command palette.*Nothing for “a\$&b”$/);
});
