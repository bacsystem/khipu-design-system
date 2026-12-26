// Ayuda de las pruebas de las páginas de componentes: revisa que el fragmento «Código» traiga lo que usa. No es una prueba.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
import { cargarTsx } from "./cargar-tsx.mjs";

const analizar = (codigo) => ts.createSourceFile("x.tsx", codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/**
 * Las páginas bajo `carpeta` que muestran un «Código», usen la plantilla que usen: `PaginaComponente` (lo pinta con su prop
 * `codigo`), las que declaran `const CODIGO` (se pinte como se pinte) y las de un bloque rotulado «Código» sin esa constante,
 * que así fallan por no tenerla. Las que no entren por aquí las ve la comprobación de rutas publicadas.
 */
export const paginasConCodigo = (carpeta) =>
  readdirSync(carpeta, { recursive: true })
    .filter((f) => f.endsWith("page.tsx"))
    .map((f) => join(carpeta, f))
    .filter((f) => /<PaginaComponente[\s>]|\bconst CODIGO\b|\burl=\{?\s*["'`]Código/.test(readFileSync(f, "utf8")));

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

/** Tipos de TypeScript que no se importan: el resto de nombres globales ya está en `globalThis`. */
const TIPOS_GLOBALES = new Set(["Awaited", "Exclude", "Extract", "NonNullable", "Omit", "Parameters", "Partial", "Pick", "Readonly", "Record", "Required", "ReturnType"]);

/** Los que declaran las libs de TypeScript (`HTMLInputElement`, `KeyboardEvent`…): muchos no están en el `globalThis` de node. */
const DE_LAS_LIBS = new Set(
  ["lib.es5.d.ts", "lib.dom.d.ts"].flatMap((lib) =>
    analizar(readFileSync(join(dirname(ts.getDefaultLibFilePath({})), lib), "utf8")).statements.flatMap((s) => (ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) ? [s.name.text] : [])),
  ),
);

/** ¿Lo que se declara aquí es un nombre propio del fragmento? */
const declara = (nodo) =>
  [ts.isVariableDeclaration, ts.isBindingElement, ts.isParameter, ts.isFunctionDeclaration, ts.isFunctionExpression, ts.isClassDeclaration, ts.isClassExpression, ts.isEnumDeclaration, ts.isTypeAliasDeclaration, ts.isInterfaceDeclaration, ts.isTypeParameterDeclaration].some((es) => es(nodo));

/** ¿El identificador es una referencia a un nombre? (no el nombre de una propiedad, un atributo o lo que se declara). */
function esReferencia(nodo) {
  const padre = nodo.parent;
  if (ts.isShorthandPropertyAssignment(padre)) return true;
  if (ts.isBindingElement(padre)) return padre.initializer === nodo;
  if (ts.isQualifiedName(padre)) return padre.left === nodo;
  return padre.name !== nodo;
}

/** Los nombres que el fragmento usa (fuera de sus imports), cuáles usa como valor y cuáles declara él mismo. */
function nombres(codigo) {
  const usados = new Set();
  const propios = new Set();
  const valores = new Set();
  const recorrer = (nodo) => {
    if (ts.isImportDeclaration(nodo)) return;
    if (declara(nodo) && nodo.name && ts.isIdentifier(nodo.name)) propios.add(nodo.name.text);
    // Las etiquetas en minúscula (`<div>`) son del HTML, no nombres que importar.
    const delHtml = (ts.isJsxOpeningElement(nodo.parent ?? nodo) || ts.isJsxSelfClosingElement(nodo.parent ?? nodo) || ts.isJsxClosingElement(nodo.parent ?? nodo)) && nodo.parent?.tagName === nodo && /^[a-z]/.test(nodo.text);
    if (ts.isIdentifier(nodo) && esReferencia(nodo) && !delHtml) {
      usados.add(nodo.text);
      if (!ts.isTypeReferenceNode(nodo.parent)) valores.add(nodo.text);
    }
    ts.forEachChild(nodo, recorrer);
  };
  recorrer(analizar(codigo));
  return { usados, propios, valores };
}

/** Lo que el fragmento importa y no usa. */
export function sobrantes(codigo) {
  const { usados } = nombres(codigo);
  const importados = analizar(codigo).statements.filter(ts.isImportDeclaration).flatMap(({ importClause }) => {
    const llaves = importClause?.namedBindings;
    const porLlaves = !llaves ? [] : ts.isNamespaceImport(llaves) ? [llaves.name.text] : llaves.elements.map((e) => e.name.text);
    return importClause?.name ? [importClause.name.text, ...porLlaves] : porLlaves;
  });
  return importados.filter((n) => !usados.has(n)).map((n) => `${n} importado sin usar`);
}

/**
 * Las líneas `//` que quedan donde va JSX: dentro de un elemento se pintan como texto, y entre dos elementos sueltos se
 * pintarían al pegarlos dentro de otro (#329). Ahí el comentario se escribe `{/* … *\/}`.
 */
export function comentariosEnJsx(codigo) {
  const hallados = new Set();
  const recorrer = (nodo) => {
    if (ts.isJsxText(nodo)) for (const linea of nodo.text.split("\n")) if (/(^|\s)\/\/(\s|$)/.test(linea)) hallados.add(linea.trim());
    ts.forEachChild(nodo, recorrer);
  };
  recorrer(analizar(codigo));
  const lineas = codigo.split("\n").map((l) => l.trim()).filter(Boolean);
  lineas.forEach((linea, i) => {
    if (!linea.startsWith("//")) return;
    const antes = lineas.slice(0, i).findLast((l) => !l.startsWith("//"));
    const despues = lineas.slice(i + 1).find((l) => !l.startsWith("//"));
    if (/(\/>|<\/[\w.]*>)$/.test(antes ?? "") && despues?.startsWith("<")) hallados.add(linea);
  });
  return [...hallados].map((l) => `comentario que se pinta como texto: ${l}`);
}

/**
 * Lo que el fragmento usa sin importar e importa de donde no está. Sin importar: componentes (también los que van en una
 * prop), constantes y, sea cual sea su caja, cualquier nombre de `exportados` (lo que exporta la librería: `toast`, `cn`).
 */
export async function faltantes(codigo, { exportados = new Set() } = {}) {
  const declarados = new Set();
  /** Los imports de valor cuyo nombre se puede comprobar en el módulo: por defecto y con llaves. */
  const comprobables = [];
  const usados = new Set();
  const recorrer = (nodo) => {
    if (ts.isImportDeclaration(nodo)) {
      const clausula = nodo.importClause;
      if (!clausula) return; // solo efectos (`import "x.css"`): no declara nada
      const comprobar = (nombre) => !clausula.isTypeOnly && comprobables.push([nombre, nodo.moduleSpecifier.text]);
      if (clausula.name) {
        declarados.add(clausula.name.text);
        comprobar("default");
      }
      const llaves = clausula.namedBindings;
      if (llaves && ts.isNamespaceImport(llaves)) declarados.add(llaves.name.text);
      else
        for (const e of llaves?.elements ?? []) {
          declarados.add(e.name.text);
          if (!e.isTypeOnly) comprobar((e.propertyName ?? e.name).text);
        }
      return;
    }
    if ((ts.isJsxOpeningElement(nodo) || ts.isJsxSelfClosingElement(nodo)) && /^[A-Z]/.test(nodo.tagName.getText())) usados.add(nodo.tagName.getText().split(".")[0]);
    if (ts.isIdentifier(nodo) && /^[A-Z][A-Z0-9]*_[A-Z0-9_]+$/.test(nodo.text) && !(ts.isPropertyAccessExpression(nodo.parent) && nodo.parent.name === nodo)) usados.add(nodo.text);
    ts.forEachChild(nodo, recorrer);
  };
  recorrer(analizar(codigo));
  // Un nombre en mayúscula usado como valor (`icon={PlusIcon}`, `{ icono: Kpi }`) también hay que importarlo; los que
  // pone la app van en minúscula, y solo se piden si la librería los exporta.
  const { usados: referencias, propios, valores } = nombres(codigo);
  const global = (n) => n in globalThis || TIPOS_GLOBALES.has(n) || (DE_LAS_LIBS.has(n) && (!valores.has(n) || /(Element|Event)$/.test(n)));
  for (const n of referencias) if (exportados.has(n) || (/^[A-Z]/.test(n) && !global(n))) usados.add(n);
  const mal = [...usados].filter((n) => !declarados.has(n) && !propios.has(n)).map((n) => `${n} sin importar`);
  for (const [nombre, origen] of comprobables) {
    const interno = origen.match(/^khipu-design-system\/(.+)$/)?.[1];
    // El ESM de Node exige la extensión en los subpaths de next.
    const modulo = await (interno ? cargarTsx(interno.startsWith("lib/") ? interno : `components/${interno}`) : import(/^next\/[a-z-]+$/.test(origen) ? `${origen}.js` : origen));
    if (!(nombre in modulo) && !(nombre in Object(modulo.default))) mal.push(`${nombre} no está en ${origen}`);
  }
  return mal;
}
