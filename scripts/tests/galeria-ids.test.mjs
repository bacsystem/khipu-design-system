// La galería es una sola página: con un `id` repetido el lector anuncia la etiqueta dos veces («Descuento Descuento») y
// `Campo` duplica además `…-ayuda` y `…-error`. Ni el lint ni el build lo ven (#229).
// Se analiza el JSX de cada archivo de src/app/ejemplo: solo ids literales; los calculados no se pueden comprobar así.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const raiz = fileURLToPath(new URL("../../", import.meta.url));
const galeria = join(raiz, "src/app/ejemplo");

/** Valor de `id="x"`, `id={"x"}` o `id={`x`}`; null si el elemento no lleva un `id` literal. */
function idLiteral(apertura) {
  const atributo = apertura.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === "id");
  let valor = atributo?.initializer;
  if (valor && ts.isJsxExpression(valor)) valor = valor.expression;
  return valor && (ts.isStringLiteral(valor) || ts.isNoSubstitutionTemplateLiteral(valor)) ? valor.text : null;
}

/**
 * Ids repetidos en un archivo, como `"id (líneas 1, 2)"`. Un `<Campo id="x">` y su control con `id="x"` son el mismo id (así
 * se enlazan); lo repetido son dos `Campo`, dos controles dentro de uno, o un elemento de fuera con el id de un `Campo`.
 */
function idsRepetidos(codigo, nombre = "x.tsx") {
  const fuente = ts.createSourceFile(nombre, codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const usos = new Map();
  const anotar = (clave, nodo) => usos.set(clave, [...(usos.get(clave) ?? []), fuente.getLineAndCharacterOfPosition(nodo.getStart()).line + 1]);
  // `campo` = { id, controles } del `Campo` que envuelve al nodo.
  const recorrer = (nodo, campo) => {
    const apertura = ts.isJsxElement(nodo) ? nodo.openingElement : ts.isJsxSelfClosingElement(nodo) ? nodo : null;
    const id = apertura && idLiteral(apertura);
    if (id !== null && id !== undefined) {
      if (campo?.id === id) {
        campo.controles.push(nodo);
        if (campo.controles.length === 2) campo.controles.forEach((c) => anotar(`${id} dentro de su Campo`, c));
        else if (campo.controles.length > 2) anotar(`${id} dentro de su Campo`, nodo);
      } else anotar(id, nodo);
    }
    const dentro = id && apertura.tagName.getText() === "Campo" ? { id, controles: [] } : campo;
    ts.forEachChild(nodo, (hijo) => recorrer(hijo, dentro));
  };
  recorrer(fuente, null);
  return [...usos].filter(([, lineas]) => lineas.length > 1).map(([id, lineas]) => `${id} (líneas ${lineas.join(", ")})`);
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
  // Los calculados y los `id` que no son atributos JSX no se miran.
  assert.deepEqual(idsRepetidos(`const d = [{ id: "a" }, { id: "a" }]; const x = <>{d.map((i) => <p id={i.id} />)}<p id={\`k-\${n}\`} /><p id={\`k-\${n}\`} /></>;`), []);
});

test("ningún archivo de src/app/ejemplo repite un id literal (#229)", () => {
  const archivos = readdirSync(galeria, { recursive: true }).filter((f) => f.endsWith(".tsx")).map((f) => join(galeria, f));
  assert.ok(archivos.some((f) => f.endsWith("galeria.tsx")), "no se encontró la galería");
  const repetidos = archivos.flatMap((f) => idsRepetidos(readFileSync(f, "utf8"), f).map((r) => `${relative(raiz, f)}: ${r}`));
  assert.deepEqual(repetidos, []);
});
