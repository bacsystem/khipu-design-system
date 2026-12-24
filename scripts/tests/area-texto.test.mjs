import assert from "node:assert/strict";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Campo, AreaTexto } = await cargarTsx("components/formularios/campo");
const { CAMPO, CAMPO_BASE } = await cargarTsx("lib/estilos");
const { ajustarAltura } = await cargarTsx("lib/ajustar-altura");
const { avisoRestantes, TEXTOS_CONTADOR } = await cargarTsx("lib/contador-texto");

const pintar = (p) => renderToStaticMarkup(h(AreaTexto, { id: "x", ...p }));
const area = (html) => html.match(/<textarea[^>]*>/)[0];

test("el aviso solo sale en el último 10 % del límite", () => {
  const aviso = (usados) => avisoRestantes(usados, 250, TEXTOS_CONTADOR.restantes);
  assert.equal(aviso(0), "");
  assert.equal(aviso(224), "");
  assert.equal(aviso(225), "Quedan 25 caracteres");
  assert.equal(aviso(249), "Queda 1 carácter");
  assert.equal(aviso(250), "Quedan 0 caracteres");
  assert.equal(aviso(251), "Sobran 1 carácter");
  assert.equal(avisoRestantes(4, 5, TEXTOS_CONTADOR.restantes), "Queda 1 carácter", "un límite corto redondea hacia arriba");
});

// #244: con `h-control` (de `CAMPO`) el área ignoraba `rows`.
test("CAMPO es la altura más CAMPO_BASE, y CAMPO_BASE no fija ninguna", () => {
  assert.equal(CAMPO, `h-control ${CAMPO_BASE}`);
  assert.equal(
    CAMPO,
    "h-control w-full cursor-text rounded-lg border border-input bg-card px-3 text-campo md:text-control text-foreground transition-[border-color,box-shadow] duration-(--duracion-rapida) ease-salida outline-none placeholder:text-texto-terciario focus:border-acento-texto focus:ring-3 focus:ring-acento/55 dark:focus:border-acento dark:focus:ring-acento/25 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 disabled:cursor-not-allowed disabled:opacity-60 dark:aria-invalid:focus:border-destructive dark:aria-invalid:focus:ring-destructive/15 aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring forced-colors:focus:outline-2 forced-colors:focus:outline-solid",
  );
  assert.doesNotMatch(CAMPO_BASE, /(^| |:)h-/);
});

test("el área no fija la altura: mandan `rows` y el `className` de quien la usa", () => {
  const clases = (p) => area(pintar(p)).match(/ class="([^"]*)"/)[1].split(" ");
  for (const p of [{ rows: 10 }, { autoAjuste: true }]) {
    const c = clases(p);
    assert.ok(c.includes("min-h-20"));
    assert.deepEqual(c.filter((x) => /(^|:)h-/.test(x)), [], JSON.stringify(p));
  }
  assert.match(area(pintar({ rows: 10 })), / rows="10"/);
  assert.ok(clases({ className: "h-40" }).includes("h-40"));
});

test("sin autoAjuste ni contador es el textarea de siempre", () => {
  const html = pintar({ maxLength: 250, defaultValue: "hola" });
  assert.match(html, /^<textarea/);
  assert.match(area(html), / class="[^"]*resize-y/);
  assert.doesNotMatch(html, /field-sizing|style=|aria-live|aria-describedby/);
});

test("autoAjuste: field-sizing, sin tirador y con los topes de filas", () => {
  const html = area(pintar({ autoAjuste: true, maxFilas: 6 }));
  assert.match(html, / class="[^"]*field-sizing-content resize-none/);
  assert.doesNotMatch(html, /resize-y/);
  assert.match(html, /style="min-height:calc\(3lh \+ 1rem \+ 2px\);max-height:calc\(6lh \+ 1rem \+ 2px\)"/);
  const sinTope = area(pintar({ autoAjuste: true, minFilas: 2, style: { color: "red" } }));
  assert.match(sinTope, /style="min-height:calc\(2lh \+ 1rem \+ 2px\);color:red"/);
});

test("contador: cuenta lo escrito, con value o defaultValue, y describe el área", () => {
  for (const prop of ["value", "defaultValue"]) {
    const html = pintar({ contador: true, maxLength: 250, [prop]: "ACME", onChange() {} });
    assert.match(html, /<span aria-hidden="true"[^>]*>4\/250<\/span>/, prop);
    const id = area(html).match(/aria-describedby="([^"]*)"/)[1];
    assert.ok(html.includes(`<span id="${id}" hidden="">4 de 250 caracteres</span>`), prop);
    assert.match(area(html), /maxLength="250"/);
  }
  assert.match(pintar({ contador: true, maxLength: 9 }), /<span aria-live="polite" class="sr-only"><\/span>/);
});

test("contador: cuenta en unidades UTF-16, como `maxLength`", () => {
  assert.match(pintar({ contador: true, maxLength: 5, value: "😀", onChange() {} }), />2\/5</);
});

// El recorte del scroll se simula: al poner `height: auto`, los ancestros pierden su `scrollTop`.
test("respaldo de altura: devuelve el scroll de la página y de los contenedores", () => {
  const caja = (scrollTop, parentElement = null) => ({ scrollTop, scrollLeft: 0, parentElement, scrollTo({ top, behavior }) { this.scrollTop = top; this.behavior = behavior; } });
  const pagina = caja(1240);
  const panel = caja(80, caja(0, pagina));
  let alto = "300px"; // el texto se acaba de borrar
  const area = Object.defineProperties(caja(12, panel), Object.getOwnPropertyDescriptors({
    // Como en el navegador: sin pasar antes por `auto`, `scrollHeight` no baja del alto que ya tiene.
    get scrollHeight() {
      return alto === "auto" ? 100 : Math.max(100, parseInt(alto, 10) - 2);
    },
    offsetHeight: 83,
    clientHeight: 81,
    style: {
      get height() { return alto; },
      set height(v) {
        alto = v;
        if (v === "auto") for (const el of [area, panel, pagina]) el.scrollTop = 0;
      },
    },
  }));
  ajustarAltura(area);
  assert.equal(alto, "102px");
  assert.deepEqual([area.scrollTop, panel.scrollTop, pagina.scrollTop], [12, 80, 1240]);
  assert.equal(pagina.behavior, "instant");
});

test("respaldo de altura: con `field-sizing` no mide ni toca la altura", (t) => {
  const antes = globalThis.CSS;
  t.after(() => {
    globalThis.CSS = antes;
  });
  globalThis.CSS = { supports: (propiedad, valor) => propiedad === "field-sizing" && valor === "content" };
  const tocado = [];
  const area = {
    scrollTop: 0,
    scrollLeft: 0,
    parentElement: null,
    get scrollHeight() {
      tocado.push("scrollHeight");
      return 100;
    },
    style: {
      set height(v) {
        tocado.push(v);
      },
    },
  };
  ajustarAltura(area);
  assert.deepEqual(tocado, []);
});

test("contador sin maxLength no pinta nada", () => {
  assert.match(pintar({ contador: true }), /^<textarea[^>]*><\/textarea>$/);
});

test("contador en rojo solo si el texto se pasa del límite", () => {
  const marca = (value) => pintar({ contador: true, maxLength: 4, value, onChange() {} }).match(/<span aria-hidden="true" class="([^"]*)"/)[1];
  assert.doesNotMatch(marca("ACME"), /destructive/);
  assert.match(marca("ACME1"), /text-destructive/);
});

test("contador dentro de un Campo: primero el error, después el contador", () => {
  const html = renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "Glosa", error: "Mal" }, h(AreaTexto, { id: "x", contador: true, maxLength: 10 })));
  assert.match(area(html), /aria-describedby="x-error [^" ]+-contador"/);
});

test("los textos del contador se traducen uno a uno", () => {
  const html = pintar({ contador: true, maxLength: 10, textosContador: { descripcion: (u, m) => `${u} of ${m}` } });
  assert.match(html, />0 of 10</);
  assert.match(html, />0\/10</);
});
