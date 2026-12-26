// Ayuda de las pruebas de las páginas de componentes: revisa que el fragmento «Código» traiga lo que usa. No es una prueba.
import { readFileSync } from "node:fs";
import ts from "typescript";
import { cargarTsx } from "./cargar-tsx.mjs";

const analizar = (codigo) => ts.createSourceFile("x.tsx", codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/** El texto de `const CODIGO = `…`` de un `page.tsx`. */
export function codigoDe(ruta) {
  let texto;
  const recorrer = (nodo) => {
    if (ts.isVariableDeclaration(nodo) && nodo.name.getText() === "CODIGO" && ts.isNoSubstitutionTemplateLiteral(nodo.initializer)) texto = nodo.initializer.text;
    ts.forEachChild(nodo, recorrer);
  };
  recorrer(analizar(readFileSync(ruta, "utf8")));
  return texto;
}

/** Lo que el fragmento usa sin importar (componentes en JSX y constantes `EN_MAYUSCULAS`) e importa de donde no está. */
export async function faltantes(codigo) {
  const importados = new Map();
  const usados = new Set();
  const recorrer = (nodo) => {
    if (ts.isImportDeclaration(nodo)) {
      for (const e of nodo.importClause.namedBindings.elements) importados.set(e.name.text, nodo.moduleSpecifier.text);
      return;
    }
    if ((ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)) && /^[A-Z]/.test(nodo.tagName.getText())) usados.add(nodo.tagName.getText());
    if (ts.isIdentifier(nodo) && /^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(nodo.text) && !(ts.isPropertyAccessExpression(nodo.parent) && nodo.parent.name === nodo)) usados.add(nodo.text);
    ts.forEachChild(nodo, recorrer);
  };
  recorrer(analizar(codigo));
  const mal = [...usados].filter((n) => !importados.has(n)).map((n) => `${n} sin importar`);
  for (const [nombre, origen] of importados) {
    const interno = origen.match(/^khipu-design-system\/(.+)$/)?.[1];
    const modulo = await (interno ? cargarTsx(interno.startsWith("lib/") ? interno : `components/${interno}`) : import(origen));
    if (!(nombre in modulo)) mal.push(`${nombre} no está en ${origen}`);
  }
  return mal;
}
