import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { GrupoAcciones } = await cargarTsx("components/ui/grupo-acciones");
const { BotonDividido } = await cargarTsx("components/ui/boton-dividido");

const botones = (html) => html.match(/<button[^>]*>/g) ?? [];
const clases = (html) => html.match(/^<div[^>]*class="([^"]*)"/)[1].replaceAll("&amp;", "&").replaceAll("&gt;", ">").split(" ");
// Los `span` invisibles que base-ui añade con un menú abierto (guardas de foco y ancla del portal) no cuentan como botones.
const GUARDA = "[data-base-ui-focus-guard],[aria-owns]";

test("GrupoAcciones es un grupo con nombre y con el data-slot que espera Button", () => {
  const html = renderToStaticMarkup(h(GrupoAcciones, { etiqueta: "Navegar por meses" }, h("button", null, "Hoy")));
  assert.match(html, /^<div role="group" aria-label="Navegar por meses" data-slot="button-group" data-orientation="horizontal"/);
  assert.doesNotMatch(renderToStaticMarkup(h(GrupoAcciones, null)), /aria-label/);
});

test("GrupoAcciones une los bordes y redondea solo los extremos, en cada orientación", () => {
  const primero = `[&>:not(${GUARDA}):not(:not(${GUARDA})~*)]`;
  const ultimo = `[&>:not(${GUARDA}):not(:has(~:not(${GUARDA})))]`;
  const siguientes = `[&>:not(${GUARDA})~:not(${GUARDA})]`;
  for (const [orientacion, esperadas, ajenas] of [
    ["horizontal", ["flex-row", `${primero}:rounded-l-full`, `${ultimo}:rounded-r-full`, `${siguientes}:-ml-px`], ["flex-col", `${siguientes}:-mt-px`]],
    ["vertical", ["flex-col", `${primero}:rounded-t-lg`, `${ultimo}:rounded-b-lg`, `${siguientes}:-mt-px`], ["flex-row", `${siguientes}:-ml-px`]],
  ]) {
    const c = clases(renderToStaticMarkup(h(GrupoAcciones, { orientacion })));
    for (const clase of [...esperadas, `[&>:not(${GUARDA})]:rounded-none`]) assert.ok(c.includes(clase), `${orientacion}: falta ${clase}`);
    for (const clase of ajenas) assert.ok(!c.includes(clase), `${orientacion}: sobra ${clase}`);
  }
});

test("BotonDividido pinta la acción principal y un ▾ con nombre propio que abre un menú", () => {
  const html = renderToStaticMarkup(h(BotonDividido, { menu: null }, "Emitir"));
  const [principal, mas] = botones(html);
  assert.equal(botones(html).length, 2);
  assert.match(html, /^<div role="group" data-slot="button-group"/);
  assert.match(principal, /type="button"/);
  assert.doesNotMatch(principal, /aria-haspopup/);
  assert.match(mas, /aria-haspopup="menu"/);
  assert.match(mas, /aria-expanded="false"/);
  assert.match(mas, /aria-label="Más acciones"/);
  assert.match(mas, /title="Más acciones"/);
  assert.match(botones(renderToStaticMarkup(h(BotonDividido, { menu: null, etiquetaMas: "More actions" }, "Issue")))[1], /aria-label="More actions"/);
});

test("BotonDividido: las props van al botón principal y la variante a los dos", () => {
  const html = renderToStaticMarkup(h(BotonDividido, { menu: null, type: "submit", form: "f1", variant: "outline" }, "Emitir"));
  const [principal, mas] = botones(html);
  assert.match(principal, /type="submit"/);
  assert.match(principal, /form="f1"/);
  assert.match(mas, /type="button"/);
  assert.doesNotMatch(mas, /form=/);
  for (const b of [principal, mas]) assert.match(b, /[" ]border-border[" ]/);
});

test("BotonDividido: disabled bloquea los dos botones", () => {
  const activos = botones(renderToStaticMarkup(h(BotonDividido, { menu: null }, "Emitir")));
  for (const b of activos) assert.doesNotMatch(b, / disabled=""/);
  const bloqueados = botones(renderToStaticMarkup(h(BotonDividido, { menu: null, disabled: true }, "Emitir")));
  assert.equal(bloqueados.length, 2);
  for (const b of bloqueados) assert.match(b, / disabled=""/);
});

test("BotonDividido pone los ítems de `menu` dentro del contenido del menú", () => {
  const menu = h("span", null, "Guardar borrador");
  const contiene = (nodo) =>
    Array.isArray(nodo) ? nodo.some(contiene) : nodo === menu || Boolean(nodo?.props && contiene(nodo.props.children));
  assert.ok(contiene(BotonDividido({ menu, children: "Emitir" })));
});
