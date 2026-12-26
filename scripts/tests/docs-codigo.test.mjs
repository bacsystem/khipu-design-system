// El «Código» de todas las páginas de la demo (#331): el lector lo copia, así que importa lo que usa, no importa de más y no
// deja comentarios que se pintan como texto. Las páginas se descubren; una nueva entra sola.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { cargarTsx } from "./cargar-tsx.mjs";
import { codigoDe, comentariosEnJsx, faltantes, paginasConCodigo, sobrantes } from "./snippets-docs.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const APP = join(RAIZ, "src/app");
const { rutasPublicadas } = await cargarTsx("app/_docs/paginas");
const DOCS = join(APP, "(docs)");
const PAGINAS = paginasConCodigo(DOCS);
/** Las rutas publicadas del sitio de documentación que no muestran «Código»: la Introducción. */
const SIN_CODIGO = ["/"];

/** De las `rutas` publicadas con página bajo `carpeta`, las que no están entre las halladas ni en `sinCodigo`, y las de `sinCodigo` que sobran. */
function descuadres(carpeta, rutas, halladas, sinCodigo) {
  const conPagina = rutas.filter((ruta) => existsSync(join(carpeta, ruta, "page.tsx")));
  const revisadas = new Set(halladas.map((f) => join(dirname(f), ".")));
  const revisada = (ruta) => revisadas.has(join(carpeta, ruta, "."));
  return [
    ...conPagina.filter((ruta) => !revisada(ruta) && !sinCodigo.includes(ruta)).map((ruta) => `${ruta}: publicada y sin «Código» revisado`),
    ...sinCodigo.filter((ruta) => !conPagina.includes(ruta) || revisada(ruta)).map((ruta) => `${ruta}: sobra en la lista sin «Código»`),
  ];
}

/** Todo lo que exporta la librería: un fragmento que use uno de estos nombres tiene que importarlo, también si va en minúscula. */
const EXPORTADOS = new Set();
for (const carpeta of ["components", "lib"]) {
  for (const f of readdirSync(join(RAIZ, "src", carpeta), { recursive: true }).filter((f) => /\.tsx?$/.test(f))) {
    for (const nombre of Object.keys(await cargarTsx(`${carpeta}/${f.replace(/\.tsx?$/, "")}`))) EXPORTADOS.add(nombre);
  }
}

test("cada página con «Código» pasa su `CODIGO` literal", () => {
  // Toda ruta publicada del sitio tiene que estar: así un fallo del descubrimiento no deja el test en verde.
  assert.deepEqual(descuadres(DOCS, rutasPublicadas(), PAGINAS, SIN_CODIGO), []);
  for (const pagina of PAGINAS) {
    assert.ok(codigoDe(pagina), `${relative(RAIZ, pagina)}: sin \`const CODIGO\` literal`);
    assert.match(readFileSync(pagina, "utf8"), /\scodigo=\{CODIGO\}/, relative(RAIZ, pagina));
  }
});

test("el «Código» de cada página importa lo que usa, usa lo que importa y no pinta comentarios", async () => {
  const mal = [];
  for (const pagina of PAGINAS) {
    const codigo = codigoDe(pagina);
    if (!codigo) continue;
    for (const defecto of [...(await faltantes(codigo, { exportados: EXPORTADOS })), ...sobrantes(codigo), ...comentariosEnJsx(codigo)]) mal.push(`${relative(APP, pagina)}: ${defecto}`);
  }
  assert.deepEqual(mal, []);
});

test("las comprobaciones ven cada defecto, y no confunden lo que pone la app", async () => {
  assert.deepEqual(await faltantes(`<Button icon={PlusIcon} columnas={[{ celda: Estado }]} onClick={quitar} rutas={rutas} />`), ["Button sin importar", "PlusIcon sin importar", "Estado sin importar"]);
  assert.deepEqual(await faltantes(`import Link from "next/link";\nimport { useRouter } from "next/navigation";\nconst Ir = () => <Link href="/" />;\nuseRouter(); Ir; new Date(); const f: Record<string, Date> = {};`), []);
  assert.deepEqual(await faltantes(`import { useRuta } from "next/navigation";\nuseRuta();`), ["useRuta no está en next/navigation"]);
  // En minúscula solo si lo exporta la librería y el fragmento no lo declara.
  assert.deepEqual(await faltantes(`toast.ok(cn(rutas)); const { useApariencia } = app; useApariencia(); <div />`, { exportados: new Set(["toast", "cn", "useApariencia", "div"]) }), ["toast sin importar", "cn sin importar"]);
  for (const nombre of ["toast", "cn", "useApariencia"]) assert.ok(EXPORTADOS.has(nombre), nombre);
  // Lo que declara el propio fragmento, también como etiqueta.
  assert.deepEqual(await faltantes(`const Ir = () => <div />;\nfunction Demo() { return <Ir />; }\n<Demo />;\n<X>{({ Icono }) => <Icono />}</X>`), ["X sin importar"]);
  assert.deepEqual(await faltantes(`function f<T>(x: T): T { return x; }\nclass Caja {}\nenum Estado { A }\nnew Caja(); Estado.A;`), []);
  // Tipos del DOM; como valor, un nombre del DOM que también puede ser un componente se sigue pidiendo.
  assert.deepEqual(await faltantes(`const f = (e: KeyboardEvent, i: HTMLInputElement, m: MouseEvent) => i instanceof HTMLElement;`), []);
  assert.deepEqual(await faltantes(`<Text icon={Range} />`), ["Text sin importar", "Range sin importar"]);
  assert.deepEqual(sobrantes(`import React from "react";\nimport * as I from "@phosphor-icons/react";\nimport { A, B as C, cn } from "x";\nimport type { T } from "x";\n<A />; cn(); const o = { C: 1 }; o.C; <div T="1" />`), ["React importado sin usar", "I importado sin usar", "C importado sin usar", "T importado sin usar"]);
  assert.deepEqual(sobrantes(`import { a, B } from "x";\nimport type { T } from "x";\nconst o = { a }; let v: T; <B.Item />`), []);
  assert.deepEqual(comentariosEnJsx(`<div>\n  // dentro\n  <A /> // detrás\n</div>`), ["comentario que se pinta como texto: // dentro", "comentario que se pinta como texto: // detrás"]);
  assert.deepEqual(comentariosEnJsx(`<A />\n// entre dos\n<B />`), ["comentario que se pinta como texto: // entre dos"]);
  assert.deepEqual(comentariosEnJsx(`// antes de todo\nconst a = 1; // al final\n// sobre el JSX\n<a href="https://x.pe">{/* bien */}\n  {x // bien\n  }\n</a>`), []);
});

test("se revisa el «Código» de cualquier plantilla: de componente y de guía", (t) => {
  const carpeta = mkdtempSync(join(tmpdir(), "khipu-paginas-"));
  t.after(() => rmSync(carpeta, { recursive: true, force: true }));
  const escribir = (ruta, texto) => {
    mkdirSync(dirname(join(carpeta, ruta)), { recursive: true });
    writeFileSync(join(carpeta, ruta), texto);
  };
  const codigo = "const CODIGO = `<Button />`;\n";
  escribir("componentes/button/page.tsx", `${codigo}export default () => <PaginaComponente slug="button" codigo={CODIGO} />;`);
  escribir("fundamentos/colores/page.tsx", `${codigo}export default () => (\n  <PaginaGuia slug="colores">\n    <BloqueCodigo url="Código" codigo={CODIGO} />\n  </PaginaGuia>\n);`);
  // Con `const CODIGO` entra aunque el bloque se rotule de otra forma, y con el rótulo en llaves aunque falte la constante.
  escribir("fundamentos/alturas/page.tsx", `${codigo}export default () => <PaginaGuia><BloqueCodigo url="Uso" codigo={CODIGO} /></PaginaGuia>;`);
  escribir("fundamentos/iconos/page.tsx", `export default () => <PaginaGuia><BloqueCodigo url={"Código"} codigo="x" /></PaginaGuia>;`);
  // Una guía sin «Código» (solo un comando) no entra, ni un archivo que no es la página.
  escribir("empezar/instalacion/page.tsx", `export default () => <PaginaGuia><BloqueCodigo url="Instalar" codigo="npm i" /></PaginaGuia>;`);
  escribir("fundamentos/colores/demo.tsx", `<BloqueCodigo url="Código" />`);
  const halladas = paginasConCodigo(carpeta).map((f) => relative(carpeta, f)).sort();
  assert.deepEqual(halladas, ["componentes/button", "fundamentos/alturas", "fundamentos/colores", "fundamentos/iconos"].map((r) => join(r, "page.tsx")));
  assert.equal(codigoDe(join(carpeta, "fundamentos/colores/page.tsx")), "<Button />");
  const rutas = ["/componentes/button", "/empezar/instalacion", "/empezar/sin-pagina"];
  const absolutas = halladas.map((f) => join(carpeta, f));
  assert.deepEqual(descuadres(carpeta, rutas, absolutas, []), ["/empezar/instalacion: publicada y sin «Código» revisado"]);
  assert.deepEqual(descuadres(carpeta, rutas, absolutas, ["/empezar/instalacion"]), []);
  assert.deepEqual(descuadres(carpeta, rutas, absolutas, ["/empezar/instalacion", "/componentes/button", "/no-publicada"]), ["/componentes/button: sobra en la lista sin «Código»", "/no-publicada: sobra en la lista sin «Código»"]);
});
