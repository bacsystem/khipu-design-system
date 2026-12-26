// En una página de la demo: con un `id` repetido el lector anuncia la etiqueta dos veces («Descuento Descuento») y
// `Campo` duplica además `…-ayuda` y `…-error`. Ni el lint ni el build lo ven (#229).
// Se analiza el JSX de cada archivo de src/app: solo ids literales; los calculados no se pueden comprobar así.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const raiz = fileURLToPath(new URL("../../", import.meta.url));
const app = join(raiz, "src/app");

/** Valor de `id="x"`, `id={"x"}` o `id={`x`}`; null si el elemento no lleva un `id` literal. */
function idLiteral(apertura) {
  const atributo = apertura.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === "id");
  let valor = atributo?.initializer;
  if (valor && ts.isJsxExpression(valor)) valor = valor.expression;
  return valor && (ts.isStringLiteral(valor) || ts.isNoSubstitutionTemplateLiteral(valor)) ? valor.text : null;
}

/** Junta dos recuentos `id → líneas`: lo que se pinta a la vez se suma. */
function sumar(a, b) {
  for (const [id, lineas] of b) a.set(id, [...(a.get(id) ?? []), ...lineas]);
  return a;
}

/** Junta las dos ramas de un ternario: solo se pinta una, así que de cada id cuenta la que más veces lo tiene. */
function elegir(a, b) {
  for (const [id, lineas] of b) if (lineas.length > (a.get(id)?.length ?? 0)) a.set(id, lineas);
  return a;
}

/**
 * Ids repetidos en un archivo, como `"id (líneas 1, 2)"`. Un `<Campo id="x">` y su control con `id="x"` son el mismo id (así
 * se enlazan); lo repetido son dos `Campo`, dos controles dentro de uno, o un elemento de fuera con el id de un `Campo` o con
 * el `x-ayuda` / `x-error` que este genera. Las ramas de un ternario se excluyen entre sí.
 * Límite: otras exclusiones no se reconocen (`{a && …}{!a && …}`, dos `return`) y saldrían como repetidos: usa un ternario.
 */
function idsRepetidos(codigo, nombre = "x.tsx") {
  const fuente = ts.createSourceFile(nombre, codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const linea = (nodo) => fuente.getLineAndCharacterOfPosition(nodo.getStart()).line + 1;
  const dentroDeCampo = [];
  // Devuelve `id → líneas` de lo que pinta el nodo; `campo` es el id del `Campo` que lo envuelve. Sus controles van aparte,
  // bajo la clave `control`, hasta que ese `Campo` los cuenta.
  const control = Symbol("control");
  const recorrer = (nodo, campo) => {
    if (ts.isConditionalExpression(nodo)) {
      return sumar(recorrer(nodo.condition, campo), elegir(recorrer(nodo.whenTrue, campo), recorrer(nodo.whenFalse, campo)));
    }
    const apertura = ts.isJsxElement(nodo) ? nodo.openingElement : ts.isJsxSelfClosingElement(nodo) ? nodo : null;
    const id = apertura ? idLiteral(apertura) : null;
    const esCampo = id !== null && apertura.tagName.getText() === "Campo";
    const ids = new Map();
    ts.forEachChild(nodo, (hijo) => void sumar(ids, recorrer(hijo, esCampo ? id : campo)));
    if (esCampo) {
      const controles = ids.get(control) ?? [];
      if (controles.length > 1) dentroDeCampo.push(`${id} dentro de su Campo (líneas ${controles.join(", ")})`);
      ids.delete(control);
      const mensajes = apertura.attributes.properties.map((a) => a.name?.getText()).filter((n) => n === "ayuda" || n === "error");
      for (const propio of [id, ...mensajes.map((m) => `${id}-${m}`)]) sumar(ids, new Map([[propio, [linea(nodo)]]]));
    } else if (id !== null) {
      sumar(ids, new Map([[id === campo ? control : id, [linea(nodo)]]]));
    }
    return ids;
  };
  const repetidos = [...recorrer(fuente, null)].filter(([id, lineas]) => id !== control && lineas.length > 1);
  return [...repetidos.map(([id, lineas]) => `${id} (líneas ${lineas.join(", ")})`), ...dentroDeCampo];
}

test("idsRepetidos: un Campo y su control comparten id; repetirlo de otra forma no", () => {
  const campo = (id, control = id) => `<Campo id="${id}"><Entrada id="${control}" /></Campo>`;
  assert.deepEqual(idsRepetidos(`<>${campo("a")}${campo("b")}</>`), []);
  assert.deepEqual(idsRepetidos(`<>\n${campo("a")}\n${campo("a")}\n</>`), ["a (líneas 2, 3)"]);
  // El caso de #211: dos `Campo` con el mismo id y controles sin `id`.
  assert.deepEqual(idsRepetidos(`<>\n<Campo id="d"><X /></Campo>\n<Campo id={"d"}><Y /></Campo>\n</>`), ["d (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<Campo id="a">\n<Entrada id="a" />\n<Entrada id="a" />\n</Campo>`), ["a dentro de su Campo (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<>\n<p id="a" />\n${campo("a")}\n</>`), ["a (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<>\n<p id={\`t\`} />\n<h3 id="t">x</h3>\n</>`), ["t (líneas 2, 3)"]);
  // Ramas que se excluyen (H1 de #231): el control de un `Campo`, un elemento suelto o el `Campo` entero.
  assert.deepEqual(idsRepetidos(`<Campo id="a">{x ? <Entrada id="a" /> : <Selector id="a" />}</Campo>`), []);
  assert.deepEqual(idsRepetidos(`<>{x ? <p id="t" /> : <h3 id="t" />}</>`), []);
  assert.deepEqual(idsRepetidos(`<>{x ? ${campo("a")} : y ? ${campo("a")} : null}</>`), []);
  // Un ternario no esconde lo que sí coincide: dentro de una rama, o entre una rama y lo de fuera.
  assert.deepEqual(idsRepetidos(`<Campo id="a">\n{x ? <><i id="a" />\n<b id="a" /></> : <u id="a" />}</Campo>`), ["a dentro de su Campo (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<>\n<p id="t" />\n{x ? <i id="t" /> : null}\n</>`), ["t (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<Campo id="a">\n{x ? <u id="a" /> : <><i id="a" />\n<b id="a" /></>}</Campo>`), ["a dentro de su Campo (líneas 2, 3)"]);
  // Los ids que genera `Campo` para su ayuda y su error.
  assert.deepEqual(idsRepetidos(`<>\n<Campo id="a" ayuda="x"><Entrada id="a" /></Campo>\n<p id="a-ayuda" />\n</>`), ["a-ayuda (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<>\n<Campo id="a" error={e}><Entrada id="a" /></Campo>\n<p id="a-error" />\n</>`), ["a-error (líneas 2, 3)"]);
  assert.deepEqual(idsRepetidos(`<>${campo("a")}<p id="a-ayuda" /></>`), []);
  // Los calculados y los `id` que no son atributos JSX no se miran.
  assert.deepEqual(idsRepetidos(`const d = [{ id: "a" }, { id: "a" }]; const x = <>{d.map((i) => <p id={i.id} />)}<p id={\`k-\${n}\`} /><p id={\`k-\${n}\`} /></>;`), []);
});

test("ningún archivo de src/app repite un id literal (#229)", () => {
  const archivos = readdirSync(app, { recursive: true }).filter((f) => f.endsWith(".tsx")).map((f) => join(app, f));
  // Las muestras de formularios son las que llevan `id`: si el recorrido dejara de verlas, esta prueba no miraría nada.
  assert.ok(archivos.some((f) => f.endsWith(join("componentes", "grupos-campos", "demos.tsx"))), "no se encontraron las muestras");
  const repetidos = archivos.flatMap((f) => idsRepetidos(readFileSync(f, "utf8"), f).map((r) => `${relative(raiz, f)}: ${r}`));
  assert.deepEqual(repetidos, []);
});
