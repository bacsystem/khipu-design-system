// #270: los controles de `nav/`, `navegacion/`, `feedback/` y `patrones/` que mostraban el contorno del navegador llevan el foco del kit.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime.js";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { FOCO, FOCO_INTERIOR } = await cargarTsx("lib/estilos");
const { LogoMarca } = await cargarTsx("components/nav/logo");
const { SidebarNav } = await cargarTsx("components/nav/sidebar-nav");
const { ThemeToggle } = await cargarTsx("components/nav/theme-toggle");
const { BotonCopiar } = await cargarTsx("components/patrones/boton-copiar");
const { BloqueCodigo, Segmentado } = await cargarTsx("components/patrones/bloque-codigo");
const { IndiceSecciones } = await cargarTsx("components/navegacion/indice-secciones");

/** Cada etiqueta que casa con `patron` lleva todas las clases de `receta` y no anula el contorno fuera de ella. */
function conFoco(elemento, patron, receta, cuantos = 1) {
  const etiquetas = renderToStaticMarkup(elemento).match(patron) ?? [];
  assert.equal(etiquetas.length, cuantos, `${patron}`);
  for (const etiqueta of etiquetas) {
    const clases = etiqueta.match(/ class="([^"]*)"/)[1].split(" ");
    for (const c of receta.split(" ")) assert.ok(clases.includes(c), `${c} en ${etiqueta}`);
  }
}

test("la marca y BotonCopiar llevan FOCO", () => {
  conFoco(h(LogoMarca, { nombre: "ACME" }), /<a [^>]*>/g, FOCO);
  conFoco(h(BotonCopiar, { texto: "x" }), /<button[^>]*>/g, FOCO);
});

test("los enlaces del sidebar y del índice, el tema, el código y su segmentado llevan el foco hacia dentro", () => {
  const items = [{ href: "/a", label: "A", icon: () => null }, { href: "/b", label: "B", icon: () => null }];
  conFoco(h(PathnameContext.Provider, { value: "/a" }, h(SidebarNav, { grupos: [{ titulo: "G", items }] })), /<a [^>]*>/g, FOCO_INTERIOR, 2);
  conFoco(h(IndiceSecciones, { secciones: [{ id: "a", titulo: "A" }] }), /<a [^>]*>/g, FOCO_INTERIOR);
  conFoco(h(ThemeToggle, {}), /<button[^>]*>/g, FOCO_INTERIOR, 3);
  conFoco(h(BloqueCodigo, { codigo: "x", tono: "claro" }), /<pre[^>]*>/g, FOCO_INTERIOR);
  // Sobre el código oscuro el contorno es del color del texto del código y va más adentro: pegado al borde se confunde con la tarjeta clara.
  conFoco(h(BloqueCodigo, { codigo: "x" }), /<pre[^>]*>/g, FOCO_INTERIOR.replace("focus-visible:outline-ring", "focus-visible:outline-codigo-foreground").replace("-outline-offset-2", "-outline-offset-4"));
  conFoco(h(Segmentado, { opciones: [{ id: "a", etiqueta: "A" }, { id: "b", etiqueta: "B" }], valor: "a", onCambio() {} }), /<button[^>]*>/g, FOCO_INTERIOR, 2);
});

// La paleta y los toasts viven en un portal que el render de servidor no pinta: se mira el fuente.
test("la paleta (su buscador), el toast y su acción llevan el foco del kit, como los botones de la demo", () => {
  const paleta = readFileSync("src/components/navegacion/paleta.tsx", "utf8");
  assert.equal(paleta.match(/FOCO_INTERIOR\b/g).length, 2, "el import y el buscador: las opciones no reciben foco");
  assert.doesNotMatch(paleta, /outline-none/);
  const toast = readFileSync("src/components/feedback/toast.tsx", "utf8");
  assert.match(toast, /<ToastPrimitive\.Action className=\{cn\("[^"]*", FOCO\)\}/);
  assert.match(toast, /<ToastPrimitive\.Root[\s\S]*?\n\s+FOCO,\n\s+\)\}/);
  assert.match(readFileSync("src/app/ejemplos/facturacion/tabla.tsx", "utf8"), /title="Refrescar" className=\{cn\(CONTROL_FILTRO, "[^"]*", FOCO\)\}/);
  const monto = readFileSync("src/app/(docs)/componentes/monto/demos.tsx", "utf8");
  for (const id of ["g-monto-poner-100", "g-monto-ocultar"]) assert.match(monto, new RegExp(`id="${id}" className=\\{cn\\("[^"]*", FOCO\\)\\}`), id);
});

test("el buscador de la paleta redondea su contorno y separa el texto; la zona de toasts tiene foco y nombre traducible", () => {
  assert.match(readFileSync("src/components/navegacion/paleta.tsx", "utf8"), /className=\{cn\("h-11 w-full rounded-md [^"]*\bpx-2\b[^"]*", FOCO_INTERIOR\)\}/);
  const toast = readFileSync("src/components/feedback/toast.tsx", "utf8");
  const [, apertura] = toast.match(/<ToastPrimitive\.Viewport\b([\s\S]*?)>\n/);
  assert.match(apertura, /aria-label=\{etiqueta\}/);
  assert.match(apertura, /className=\{cn\("[^"]*", FOCO\)\}/);
  assert.doesNotMatch(apertura, /outline-none/);
  assert.match(toast, /etiqueta = "Avisos"/);
  assert.match(toast, /<Lista etiqueta=\{etiqueta\} /);
});
