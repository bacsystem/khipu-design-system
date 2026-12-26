// BotonCerrar: la X común, en dos tamaños. Y que Sheet, Dialog, Popover, PanelLateral, Toast, Banner y Alerta la usen en vez de pintar la suya (#124).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const fuente = (ruta) => readFileSync(fileURLToPath(new URL(`../../src/components/${ruta}.tsx`, import.meta.url)), "utf8");

const { BotonCerrar, CERRAR_DE_VENTANA } = await cargarTsx("components/ui/boton-cerrar");
const { Alerta } = await cargarTsx("components/feedback/alerta");
const { Banner } = await cargarTsx("components/feedback/banner");

/** Los atributos y las clases del primer `<button>` del marcado. */
function boton(marcado) {
  const etiqueta = marcado.match(/<button[^>]*>/)?.[0] ?? "";
  const atributo = (nombre) => etiqueta.match(new RegExp(` ${nombre}="([^"]*)"`))?.[1];
  return { atributo, clases: (atributo("class") ?? "").replaceAll("&amp;", "&").split(" ") };
}
const pintar = (Componente, props) => renderToStaticMarkup(h(Componente, props));

test("BotonCerrar: un botón que no envía formularios, con su nombre «Cerrar» y el icono decorativo", () => {
  const marcado = pintar(BotonCerrar, {});
  const { atributo } = boton(marcado);
  assert.equal(atributo("type"), "button");
  assert.equal(atributo("aria-label"), "Cerrar");
  assert.equal(atributo("data-slot"), "boton-cerrar");
  assert.match(marcado, /<svg[^>]*aria-hidden="true"/);
});

test("BotonCerrar: `etiqueta` traduce el nombre y el resto de props llega al botón", () => {
  const { atributo } = boton(pintar(BotonCerrar, { etiqueta: "Dismiss", id: "x", type: "submit", disabled: true }));
  assert.equal(atributo("aria-label"), "Dismiss");
  assert.equal(atributo("id"), "x");
  assert.equal(atributo("type"), "submit");
  assert.equal(atributo("disabled"), "");
});

test("BotonCerrar: 32 px redondo por defecto y 18 px con `tamano=\"sm\"`, los dos con área táctil y foco", () => {
  const grande = boton(pintar(BotonCerrar, {})).clases;
  for (const clase of ["size-control", "rounded-full", "[&_svg]:size-4", "relative", "pointer-coarse:after:min-h-objetivo-tactil"]) assert.ok(grande.includes(clase), clase);
  const chico = boton(pintar(BotonCerrar, { tamano: "sm" })).clases;
  for (const clase of ["p-0.5", "rounded", "[&_svg]:size-3.5", "relative", "pointer-coarse:after:min-h-objetivo-tactil"]) assert.ok(chico.includes(clase), clase);
  assert.ok(!chico.includes("size-control"));
  for (const clases of [grande, chico]) assert.ok(clases.some((c) => c.startsWith("focus-visible:")), "sin anillo de foco");
});

test("BotonCerrar: el `className` de quien lo usa gana (`absolute` quita `relative`)", () => {
  const { clases } = boton(pintar(BotonCerrar, { className: "absolute top-4" }));
  assert.ok(clases.includes("absolute"));
  assert.ok(!clases.includes("relative"));
});

test("BotonCerrar: `heredarColor` toma el color de la banda", () => {
  const normal = boton(pintar(BotonCerrar, {})).clases;
  assert.ok(normal.includes("text-texto-terciario"));
  assert.ok(!normal.includes("text-current"));
  const heredado = boton(pintar(BotonCerrar, { heredarColor: true })).clases;
  assert.ok(heredado.includes("text-current"));
  assert.ok(heredado.includes("opacity-70"));
  assert.ok(!heredado.includes("text-texto-terciario"));
});

test("Alerta: sin `onCerrar` no hay botón", () => {
  assert.doesNotMatch(pintar(Alerta, { children: "x" }), /<button/);
});

test("Alerta: con `onCerrar`, la X al final, después de la acción; «Cerrar aviso» por defecto y `etiquetaCerrar` la traduce", () => {
  const marcado = pintar(Alerta, { children: "x", accion: "Renovar", onCerrar: () => {} });
  assert.equal(boton(marcado).atributo("aria-label"), "Cerrar aviso");
  assert.ok(marcado.indexOf("Renovar") < marcado.indexOf("<button"));
  assert.equal(boton(pintar(Alerta, { children: "x", onCerrar: () => {}, etiquetaCerrar: "Dismiss" })).atributo("aria-label"), "Dismiss");
});

test("Alerta: con X, lo que salta de línea es la caja del texto y la acción, no la X; sin X nada cambia", () => {
  const clases = (marcado) => [...marcado.matchAll(/<div[^>]*? class="([^"]*)"/g)].map((m) => m[1].split(" "));
  const [conX, cajaConX] = clases(pintar(Alerta, { children: "x", accion: "Renovar", onCerrar: () => {} }));
  assert.ok(!conX.includes("flex-wrap"), "la alerta envuelve y la X puede quedar sola en otra línea");
  assert.ok(cajaConX.includes("flex-wrap"));
  const [sinX, cajaSinX] = clases(pintar(Alerta, { children: "x", accion: "Renovar" }));
  assert.ok(sinX.includes("flex-wrap"));
  assert.deepEqual(cajaSinX, ["contents"]);
  // La X es hermana de la caja, no su hija: va detrás de los dos cierres.
  assert.match(pintar(Alerta, { children: "x", accion: "Renovar", onCerrar: () => {} }), /Renovar<\/div><\/div><button/);
});

test("Banner y Alerta usan BotonCerrar chico y con el color de la banda", () => {
  for (const Componente of [Banner, Alerta]) {
    const { atributo, clases } = boton(pintar(Componente, { children: "x", onCerrar: () => {} }));
    assert.equal(atributo("data-slot"), "boton-cerrar");
    for (const clase of ["p-0.5", "text-current", "[&_svg]:size-3.5"]) assert.ok(clases.includes(clase), clase);
  }
});

test("BotonCerrar: `heredarColor` no pinta fondo al pasar el ratón y anima su opacidad", () => {
  const heredado = boton(pintar(BotonCerrar, { tamano: "sm", heredarColor: true })).clases;
  assert.ok(heredado.includes("not-disabled:hover:bg-transparent"));
  assert.ok(!heredado.includes("not-disabled:hover:bg-secondary"), "el fondo del hover taparía el color de la banda");
  assert.ok(heredado.includes("not-disabled:hover:opacity-100"));
  assert.ok(heredado.includes("transition-[color,background-color,opacity]"));
});

// El aspecto de cada X es el que tenía antes de ser común (#124).
test("BotonCerrar: la compacta es atenuada y la de 32 px no", () => {
  assert.ok(boton(pintar(BotonCerrar, { tamano: "sm" })).clases.includes("text-muted-foreground/70"));
  assert.ok(!boton(pintar(BotonCerrar, {})).clases.includes("text-muted-foreground/70"));
});

test("la X de Dialog y Sheet conserva el hover apagado y se hunde al pulsar", () => {
  const { clases } = boton(pintar(BotonCerrar, { className: CERRAR_DE_VENTANA }));
  for (const clase of ["not-disabled:hover:bg-muted", "dark:not-disabled:hover:bg-muted/50", "motion-safe:active:scale-[0.98]", "bg-clip-padding", "transition-[color,background-color,transform]"]) assert.ok(clases.includes(clase), clase);
  assert.ok(!clases.includes("not-disabled:hover:bg-secondary"));
});

// Sheet, Dialog y Toast no montan su portal en SSR, y PanelLateral y Popover viven dentro de uno: se mira el fuente.
const CONSUMIDORES = {
  "ui/dialog": /render=\{<BotonCerrar etiqueta=\{etiquetaCerrar\} className=\{cn\(CERRAR_DE_VENTANA, "absolute top-4 right-4"\)\} \/>\}/,
  "ui/sheet": /render=\{<BotonCerrar etiqueta=\{etiquetaCerrar\} className=\{cn\(CERRAR_DE_VENTANA, "absolute top-4 right-4"\)\} \/>\}/,
  "ui/popover": /render=\{<BotonCerrar etiqueta=\{etiquetaCerrar\} tamano="sm" \/>\}/,
  "navegacion/panel-lateral": /render=\{<BotonCerrar etiqueta=\{etiquetaCerrar\} className="-mt-1 -mr-1" \/>\}/,
  "feedback/toast": /render=\{<BotonCerrar etiqueta=\{etiquetaCerrar\} tamano="sm" \/>\}/,
};

for (const [ruta, uso] of Object.entries(CONSUMIDORES)) {
  test(`${ruta}: cierra con BotonCerrar y no pinta su propia X`, () => {
    const codigo = fuente(ruta);
    assert.match(codigo, uso);
    assert.doesNotMatch(codigo, /XIcon/);
  });
}

test("ToastProvider: `etiquetaCerrar` («Cerrar» por defecto) llega a la lista", () => {
  const codigo = fuente("feedback/toast");
  assert.match(codigo, /etiquetaCerrar = "Cerrar"/);
  assert.match(codigo, /<Lista [^>]*etiquetaCerrar=\{etiquetaCerrar\}/);
});

test("BotonCerrar: deshabilitado se ve como los botones de lib/estilos.ts en sus dos tamaños, y al 40 % con `heredarColor` (#334)", async () => {
  const { BOTON_SECUNDARIO } = await cargarTsx("lib/estilos");
  const receta = BOTON_SECUNDARIO.split(" ").filter((c) => c.startsWith("disabled:")).sort();
  const deshabilitado = (props) => boton(pintar(BotonCerrar, { disabled: true, ...props })).clases.filter((c) => c.startsWith("disabled:")).sort();
  assert.deepEqual(receta, ["disabled:cursor-not-allowed", "disabled:opacity-60"]);
  for (const tamano of ["default", "sm"]) {
    assert.deepEqual(deshabilitado({ tamano }), receta, tamano);
    assert.deepEqual(deshabilitado({ tamano, heredarColor: true }), ["disabled:cursor-not-allowed", "disabled:opacity-40"], `${tamano} heredado`);
  }
});

test("BotonCerrar: deshabilitado, el puntero no cambia nada (todo hover va con `not-disabled:`), tampoco con la receta de Dialog y Sheet", () => {
  for (const tamano of ["default", "sm"]) {
    for (const heredarColor of [false, true]) {
      const { clases } = boton(pintar(BotonCerrar, { tamano, heredarColor, className: CERRAR_DE_VENTANA }));
      assert.deepEqual(clases.filter((c) => c.includes("hover:") && !c.includes("not-disabled:")), [], `${tamano} ${heredarColor}`);
    }
  }
});
