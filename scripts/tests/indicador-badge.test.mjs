import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { IndicadorBadge } = await cargarTsx("components/ui/indicador-badge");
const { Avatar } = await cargarTsx("components/ui/avatar");

const pintar = (props, hijo = h("svg", { "aria-hidden": true })) => renderToStaticMarkup(h(IndicadorBadge, props, hijo));
const marca = (html) => html.match(/<span aria-hidden="true" data-slot="indicador-badge-marca" class="([^"]*)">([^<]*)<\/span>/);
const oculto = (html) => html.match(/<span id="([^"]+)"( hidden="")?(?: class="sr-only")?>([^<]*)<\/span>/);

test("el contador se ve, es decorativo y su texto dice la cifra", () => {
  const html = pintar({ cuenta: 3 });
  assert.equal(marca(html)[2], "3");
  assert.equal(oculto(html)[3], "3 novedades");
  assert.match(html, /class="sr-only">3 novedades/);
  assert.equal(oculto(pintar({ cuenta: 1 }))[3], "1 novedad");
});

test("por encima del máximo se ve «99+» y el texto conserva la cifra real", () => {
  assert.equal(marca(pintar({ cuenta: 99 }))[2], "99");
  assert.equal(marca(pintar({ cuenta: 100 }))[2], "99+");
  assert.equal(oculto(pintar({ cuenta: 150 }))[3], "150 novedades");
  assert.equal(marca(pintar({ cuenta: 12, max: 9 }))[2], "9+");
  assert.equal(marca(pintar({ cuenta: 12, max: 9.8 }))[2], "9+");
  for (const max of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) assert.equal(marca(pintar({ cuenta: 120, max }))[2], "99+", `max ${max}`);
});

test("0, negativos, NaN, infinito y sin cuenta no pintan ni dicen nada", () => {
  for (const cuenta of [0, -3, 0.9, -0.5, Number.NaN, Number.POSITIVE_INFINITY, undefined]) {
    const html = pintar({ cuenta }, h("button", { "aria-label": "Avisos" }));
    assert.equal(html, '<span data-slot="indicador-badge" class="relative inline-flex w-fit shrink-0"><button aria-label="Avisos"></button></span>', `cuenta ${cuenta}`);
  }
  assert.equal(marca(pintar({ cuenta: 2.9 }))[2], "2");
});

test("punto: sin cifra, con su texto, y gana al contador", () => {
  const html = pintar({ punto: true });
  assert.equal(marca(html)[2], "");
  assert.ok(marca(html)[1].split(" ").includes("size-2.5"));
  assert.equal(oculto(html)[3], "Con novedades");
  assert.equal(marca(pintar({ punto: true, cuenta: 7 }))[2], "");
  const visto = [];
  pintar({ punto: true, cuenta: 7, etiqueta: (n) => (visto.push(n), "x") });
  assert.deepEqual(visto, [undefined]);
});

test("etiqueta traduce el texto y vacía deja el indicador solo visual", () => {
  assert.equal(oculto(pintar({ cuenta: 4, etiqueta: (n) => `${n} unread` }))[3], "4 unread");
  const html = pintar({ cuenta: 4, etiqueta: () => "" }, h("button", { "aria-label": "Avisos, 4" }));
  assert.equal(marca(html)[2], "4");
  assert.doesNotMatch(html, /aria-labelledby|sr-only| id=/);
});

function Enlace(props) {
  return h("a", props);
}

test("un control suma la cifra a su nombre y el texto no se lee dos veces", () => {
  for (const hijo of [
    h("button", { "aria-label": "Avisos" }),
    h("a", { href: "/a" }, "Avisos"),
    h("span", { role: "img", "aria-label": "Avisos" }),
    h("div", { role: "menuitem" }, "Avisos"),
    h(Enlace, { href: "/a" }),
    h(Enlace, { onClick() {} }),
    h(Enlace, { "aria-label": "Avisos" }),
  ]) {
    const html = pintar({ cuenta: 3 }, hijo);
    const [, idTexto, hidden] = oculto(html);
    const idHijo = html.match(/^<span[^>]*><\w+[^>]* id="([^"]+)"/)[1];
    assert.notEqual(idHijo, idTexto);
    assert.ok(html.includes(`aria-labelledby="${idHijo} ${idTexto}"`), html);
    assert.equal(hidden, ' hidden=""');
  }
});

test("una etiqueta sin rol que admita nombre lleva el texto a continuación, legible", () => {
  for (const hijo of [
    h("div", { onClick() {} }),
    h("div", { href: "/a" }),
    h("span", { "aria-label": "Avisos" }),
    h("a", { onClick() {} }, "Avisos"),
    h("span", { role: "presentation", "aria-label": "Avisos" }),
    h("div", { role: "generic", onClick() {} }),
  ]) {
    const html = pintar({ cuenta: 3 }, hijo);
    assert.doesNotMatch(html, /aria-labelledby/, html);
    assert.match(html, /<span id="[^"]+" class="sr-only">3 novedades<\/span>/);
  }
});

test("un componente que no reenvía id ni aria-labelledby pierde la cifra; con nombrarHijo={false} se lee", () => {
  const Sordo = ({ onClick }) => h("button", { onClick }, "x");
  const hijo = h(Sordo, { onClick() {} });
  const html = pintar({ cuenta: 9 }, hijo);
  assert.match(html, /<button>x<\/button>/);
  assert.equal(oculto(html)[2], ' hidden=""');
  const legible = pintar({ cuenta: 9, nombrarHijo: false }, hijo);
  assert.match(legible, /<span id="[^"]+" class="sr-only">9 novedades<\/span>/);
});

test("un control conserva su id y su aria-labelledby", () => {
  const conId = pintar({ cuenta: 3 }, h("button", { id: "campana" }));
  assert.match(conId, new RegExp(`<button id="campana" aria-labelledby="campana ${oculto(conId)[1]}">`));
  const conNombre = pintar({ cuenta: 3 }, h("button", { "aria-labelledby": "titulo" }));
  assert.ok(conNombre.includes(`aria-labelledby="titulo ${oculto(conNombre)[1]}"`), conNombre);
});

test("un hijo sin nombre no se toca, salvo que nombrarHijo lo pida (y al revés)", () => {
  const icono = pintar({ cuenta: 3 }, h("span", null, "AT"));
  assert.match(icono, /<span>AT<\/span>/);
  assert.equal(oculto(icono)[2], undefined);
  assert.match(pintar({ cuenta: 3, nombrarHijo: true }, h("div", null)), /<div id="[^"]+" aria-labelledby=/);
  assert.doesNotMatch(pintar({ cuenta: 3, nombrarHijo: false }, h("button", null)), /aria-labelledby/);
  assert.match(pintar({ cuenta: 3 }, "texto suelto"), />texto suelto</);
});

test("cada tono usa su par pleno y error es el de por defecto", () => {
  for (const [tono, par] of [
    [undefined, ["bg-destructive", "text-destructive-foreground"]],
    ["ok", ["bg-success-foreground", "text-success"]],
    ["aviso", ["bg-warning-foreground", "text-warning"]],
    ["info", ["bg-info-foreground", "text-info"]],
    ["neutro", ["bg-foreground", "text-background"]],
  ]) {
    const clases = marca(pintar({ cuenta: 1, tono }))[1].split(" ");
    for (const clase of [...par, "text-etiqueta"]) assert.ok(clases.includes(clase), `${tono}: falta ${clase}`);
  }
});

test("Avatar sin estado no cambia: la raíz es el avatar", () => {
  const html = renderToStaticMarkup(h(Avatar, { nombre: "Ana Torres" }));
  assert.match(html, /^<span class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full[^"]*"><span class="flex items-center justify-center">AT<\/span><\/span>$/);
});

test("Avatar con estado: punto decorativo, forma propia y texto traducible", () => {
  for (const [estado, texto, clase] of [
    ["en-linea", "En línea", "bg-success-foreground"],
    ["ausente", "Ausente", "border-warning-foreground"],
    ["ocupado", "Ocupado", "bg-destructive"],
  ]) {
    const html = renderToStaticMarkup(h(Avatar, { nombre: "Ana Torres", estado, tamano: "lg", className: "mi-clase" }));
    const punto = html.match(new RegExp(`<span aria-hidden="true" data-estado="${estado}" class="([^"]*)"></span>`))[1].split(" ");
    for (const c of [clase, "size-3"]) assert.ok(punto.includes(c), `${estado}: falta ${c}`);
    assert.match(html, new RegExp(`<span class="sr-only">${texto}</span></span>$`));
    assert.match(html, /^<span data-slot="avatar-con-estado" class="relative inline-flex shrink-0"><span class="[^"]*mi-clase"/);
  }
  const html = renderToStaticMarkup(h(Avatar, { nombre: "Ana", estado: "ocupado", textosEstado: { ocupado: "Busy" } }));
  assert.match(html, /<span class="sr-only">Busy<\/span>/);
});

test("Avatar: solo aparecer o quitar el estado cambia la raíz (y remonta); cambiar de estado no", () => {
  const raiz = (estado) => Avatar({ nombre: "Ana", estado });
  const conEstado = ["en-linea", "ausente", "ocupado"].map(raiz);
  for (const e of conEstado) {
    assert.equal(e.type, "span");
    assert.equal(e.key, null);
    assert.equal(e.props.children[0].type, conEstado[0].props.children[0].type);
    assert.equal(e.props.children[0].key, null);
  }
  assert.equal(raiz(undefined).type, conEstado[0].props.children[0].type);
  assert.notEqual(raiz(undefined).type, "span");
});

// Escrita a mano y no importada: quitar un rol del componente tiene que poner la suite en rojo.
const ROLES = ["button", "link", "img", "menuitem", "menuitemcheckbox", "menuitemradio", "tab", "checkbox", "radio", "switch", "option", "combobox", "textbox", "searchbox", "slider", "spinbutton", "treeitem", "gridcell"];

test("cada rol que admite nombre suma la cifra al nombre", () => {
  for (const role of ROLES) assert.match(pintar({ cuenta: 3 }, h("div", { role })), / aria-labelledby="/, role);
});

test("un rol que no admite nombre deja la cifra como texto legible", () => {
  for (const role of ["generic", "presentation", "none", "paragraph", "code", "strong"]) {
    const html = pintar({ cuenta: 3 }, h("div", { role }));
    assert.doesNotMatch(html, /aria-labelledby/, role);
    assert.match(html, /class="sr-only">3 novedades</, role);
  }
});

test("punto metido: 8 px, 4 px hacia dentro y sin sobresalir", () => {
  const clases = marca(pintar({ punto: "metido" }))[1].split(" ");
  for (const clase of ["absolute", "top-1", "right-1", "size-2", "ring-2", "ring-card", "bg-destructive", "pointer-events-none"]) assert.ok(clases.includes(clase), `falta ${clase}`);
  for (const clase of clases) assert.doesNotMatch(clase, /translate|^top-0$|^right-0$|size-2\.5/);
  const porDefecto = marca(pintar({ punto: true }))[1].split(" ");
  for (const clase of ["top-0", "right-0", "size-2.5", "translate-x-1/4", "-translate-y-1/4"]) assert.ok(porDefecto.includes(clase), `punto: falta ${clase}`);
  assert.ok(!porDefecto.includes("size-2"));
});

test("punto metido: sin cifra, con su texto y sumado al nombre del control", () => {
  const html = pintar({ punto: "metido", cuenta: 7 }, h("button", { "aria-label": "Avisos" }));
  assert.equal(marca(html)[2], "");
  assert.equal(oculto(html)[3], "Con novedades");
  assert.match(html, /aria-labelledby="/);
});

test("atributosMarca llega a la marca visible sin quitarle lo suyo", () => {
  for (const props of [{ punto: "metido" }, { punto: true }, { cuenta: 3 }]) {
    const html = pintar({ ...props, atributosMarca: { "data-sin-leer": "", title: "Sin leer", className: "mi-marca", "aria-hidden": false, "data-slot": "otro" } });
    const [etiqueta] = html.match(/<span[^>]*data-slot="indicador-badge-marca"[^>]*>/);
    assert.match(etiqueta, / data-sin-leer=""/);
    assert.match(etiqueta, / title="Sin leer"/);
    assert.match(etiqueta, / aria-hidden="true"/);
    assert.match(etiqueta, / class="pointer-events-none [^"]*mi-marca"/);
    assert.doesNotMatch(html, /data-slot="otro"/);
  }
  assert.doesNotMatch(pintar({ cuenta: 0, atributosMarca: { "data-sin-leer": "" } }), /data-sin-leer/);
});

test("un punto null, 0 o vacío (desde JavaScript) no pinta nada", () => {
  for (const punto of [null, 0, "", false, undefined]) {
    assert.equal(pintar({ punto }, h("i")), '<span data-slot="indicador-badge" class="relative inline-flex w-fit shrink-0"><i></i></span>', `punto ${JSON.stringify(punto)}`);
  }
});

// HTML que ya pintaba el componente antes de `punto="metido"` y `atributosMarca`: cambiarlo rompe los snapshots de quien lo usa.
test("sin las props nuevas el HTML es el mismo de siempre, byte a byte", () => {
  const sinId = (html) => html.replace(/id="[^"]+"/, 'id="ID"');
  const html = (clases, texto, decir) =>
    `<span data-slot="indicador-badge" class="relative inline-flex w-fit shrink-0"><i></i><span aria-hidden="true" data-slot="indicador-badge-marca" class="pointer-events-none absolute top-0 right-0 rounded-full border border-transparent ring-2 ring-card ${clases} bg-destructive text-destructive-foreground">${texto}</span><span id="ID" class="sr-only">${decir}</span></span>`;
  assert.equal(sinId(pintar({ punto: true }, h("i"))), html("size-2.5 translate-x-1/4 -translate-y-1/4", "", "Con novedades"));
  assert.equal(
    sinId(pintar({ cuenta: 3 }, h("i"))),
    html("flex h-4 min-w-4 translate-x-1/2 -translate-y-1/2 items-center justify-center px-1 text-etiqueta leading-none font-semibold tabular-nums", "3", "3 novedades"),
  );
});
