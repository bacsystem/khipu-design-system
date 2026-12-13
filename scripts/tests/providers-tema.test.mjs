// Providers: el tema por defecto llega al script de next-themes (el que pinta el tema antes de hidratar, sin parpadeo).
// Sin la prop sigue siendo el del sistema, como hasta ahora; con `temaPorDefecto="light"` quien no eligió ve el claro.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Providers } = await cargarTsx("components/providers");

/**
 * El script en línea de next-themes termina en `})(attribute, storageKey, defaultTheme, forcedTheme, themes, value,
 * enableSystem, enableColorScheme)`: se leen esos argumentos como JSON.
 */
function opcionesDelTema(props) {
  const html = renderToStaticMarkup(createElement(Providers, props, "contenido"));
  const argumentos = html.match(/\}\)\(("class".*?)\)<\/script>/s)?.[1];
  assert.ok(argumentos, "el script de next-themes está en el HTML");
  const [atributo, , temaPorDefecto, , , , sistema] = JSON.parse(`[${argumentos}]`);
  return { atributo, temaPorDefecto, sistema };
}

test("sin temaPorDefecto, el tema por defecto sigue siendo el del sistema", () => {
  assert.deepEqual(opcionesDelTema({}), { atributo: "class", temaPorDefecto: "system", sistema: true });
});

test("temaPorDefecto llega a next-themes como defaultTheme, y el sistema sigue siendo elegible", () => {
  assert.deepEqual(opcionesDelTema({ temaPorDefecto: "light" }), { atributo: "class", temaPorDefecto: "light", sistema: true });
});
