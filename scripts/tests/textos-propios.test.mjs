// Los textos en castellano que un componente escribía a mano (nombres accesibles, «Cancelar», «Copiado») ahora llegan por una prop opcional con el castellano como valor por
// defecto: sin pasarla no cambia nada, y una app en otro idioma la traduce.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const fuente = (ruta) => readFileSync(fileURLToPath(new URL(`../../src/${ruta}`, import.meta.url)), "utf8").replaceAll("\r\n", "\n");
const html = (Componente, props) => renderToStaticMarkup(createElement(Componente, props));
const ariaLabels = (marcado) => [...marcado.matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1]);

const { Spinner } = await cargarTsx("components/feedback/spinner");
const { Banner } = await cargarTsx("components/feedback/banner");
const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");
const { BotonCopiar } = await cargarTsx("components/patrones/boton-copiar");

test("Spinner: aria-label «Cargando» por defecto, y `etiqueta` lo traduce", () => {
  assert.deepEqual(ariaLabels(html(Spinner, {})), ["Cargando"]);
  assert.deepEqual(ariaLabels(html(Spinner, { etiqueta: "Loading" })), ["Loading"]);
});

test("Banner: el botón de cerrar dice «Cerrar aviso» por defecto, y `etiquetaCerrar` lo traduce", () => {
  assert.deepEqual(ariaLabels(html(Banner, { onCerrar: () => {}, children: "x" })), ["Cerrar aviso"]);
  assert.deepEqual(ariaLabels(html(Banner, { onCerrar: () => {}, etiquetaCerrar: "Dismiss", children: "x" })), ["Dismiss"]);
});

test("EntradaMonto: el selector de moneda dice «Moneda» por defecto, y `etiquetaMoneda` lo traduce", () => {
  const props = { id: "m", valor: 1, onCambio: () => {}, onMoneda: () => {} };
  assert.deepEqual(ariaLabels(html(EntradaMonto, props)), ["Moneda"]);
  assert.deepEqual(ariaLabels(html(EntradaMonto, { ...props, etiquetaMoneda: "Currency" })), ["Currency"]);
});

test("BotonCopiar: `titulo` es el nombre y, con `etiqueta`, el texto visible; sin pasarlo, «Copiar»", () => {
  assert.deepEqual(ariaLabels(html(BotonCopiar, { texto: "x" })), ["Copiar"]);
  const traducido = html(BotonCopiar, { texto: "x", titulo: "Copy", etiqueta: true });
  assert.deepEqual(ariaLabels(traducido), ["Copy"]);
  assert.match(traducido, />Copy<\/button>$/);
  assert.doesNotMatch(traducido, /Copiar/);
});

test("lo que solo se ve tras una acción (BotonCopiar «Copiado», ConfirmacionEnLinea «Cancelar», PopoverHeader «Cerrar») llega por su prop y no está escrito a mano", () => {
  const copiar = fuente("components/patrones/boton-copiar.tsx");
  assert.match(copiar, /textoCopiado = "Copiado"/);
  const sinComentarios = copiar.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.equal([...sinComentarios.matchAll(/"Copiado"/g)].length, 1, "«Copiado» solo como valor por defecto");

  const confirmacion = fuente("components/patrones/confirmacion-en-linea.tsx");
  assert.match(confirmacion, /textoCancelar = "Cancelar"/);
  assert.match(confirmacion, /\{textoCancelar\}/);
  assert.doesNotMatch(confirmacion.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""), />\s*Cancelar\s*</, "«Cancelar» escrito a mano en el JSX");

  const popover = fuente("components/ui/popover.tsx");
  assert.match(popover, /etiquetaCerrar = "Cerrar"/);
  assert.match(popover, /<BotonCerrar etiqueta=\{etiquetaCerrar\}/);
});

test("ningún componente escribe a mano el nombre «Cerrar» de su X", () => {
  const raiz = fileURLToPath(new URL("../../src/components", import.meta.url));
  const fijos = readdirSync(raiz, { recursive: true })
    .filter((archivo) => archivo.endsWith(".tsx"))
    .filter((archivo) => /aria-label="Cerrar( aviso)?"/.test(readFileSync(join(raiz, archivo), "utf8")));
  assert.deepEqual(fijos, []);
});
