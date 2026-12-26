// El «Código» de todas las páginas de la demo (#331): el lector lo copia, así que importa lo que usa, no importa de más y no
// deja comentarios que se pintan como texto. Las páginas se descubren; una nueva entra sola.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { cargarTsx } from "./cargar-tsx.mjs";
import { codigoDe, comentariosEnJsx, faltantes, sobrantes } from "./snippets-docs.mjs";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const APP = join(RAIZ, "src/app");
const { rutasPublicadas } = await cargarTsx("app/_docs/paginas");
const PAGINAS = readdirSync(APP, { recursive: true })
  .filter((f) => f.endsWith("page.tsx"))
  .map((f) => join(APP, f))
  .filter((f) => /<PaginaComponente[\s>]/.test(readFileSync(f, "utf8")));

/** Todo lo que exporta la librería: un fragmento que use uno de estos nombres tiene que importarlo, también si va en minúscula. */
const EXPORTADOS = new Set();
for (const carpeta of ["components", "lib"]) {
  for (const f of readdirSync(join(RAIZ, "src", carpeta), { recursive: true }).filter((f) => /\.tsx?$/.test(f))) {
    for (const nombre of Object.keys(await cargarTsx(`${carpeta}/${f.replace(/\.tsx?$/, "")}`))) EXPORTADOS.add(nombre);
  }
}

test("cada página de componente pasa su `CODIGO` literal", () => {
  // Todas las entradas de /componentes publicadas tienen que estar: así un fallo del descubrimiento no deja el test en verde.
  const conPagina = new Set(PAGINAS.map((f) => `/${relative(join(APP, "(docs)"), dirname(f))}`));
  assert.deepEqual(rutasPublicadas().filter((ruta) => ruta.startsWith("/componentes/") && !conPagina.has(ruta)), []);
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
