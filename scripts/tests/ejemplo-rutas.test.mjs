// La demo no enlaza a rutas que no existen (#109): todo `href` interno escrito en `src/app` tiene su `page.tsx`.
// Lo que aún no existe se muestra pendiente (ítem sin `href`, «próximamente»), no como un enlace a un 404.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "app");
const fuentes = readdirSync(APP, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => join(APP, f));

// `href="/x"`, `href: "/x"`, `href={"/x"}` y los `prefijo` de las migas. Los externos (`https://…`) no empiezan por `/`.
const ENLACE = /\b(?:href|prefijo)\s*[:=]\s*\{?\s*["'`](\/[^"'`]*)["'`]/g;
const enlaces = fuentes.flatMap((ruta) => [...readFileSync(ruta, "utf8").matchAll(ENLACE)].map((m) => ({ archivo: relative(APP, ruta), href: m[1] })));

test("el escaneo encuentra los enlaces de la navegación de ejemplo", () => {
  for (const archivo of ["ejemplos/sidebar-app.tsx", "ejemplos/barra-inferior-app.tsx", "ejemplos/layout.tsx", "(docs)/componentes/tabs-ruta/page.tsx"]) {
    assert.ok(enlaces.some((e) => e.archivo === archivo), archivo);
  }
});

test("ningún href interno de la app de ejemplo apunta a una ruta sin página", () => {
  // Los grupos de rutas (`(docs)`) no forman parte de la URL.
  const rutas = new Set(fuentes.filter((f) => f.endsWith("page.tsx")).map((f) => `/${relative(APP, dirname(f)).split(sep).filter((s) => !/^\(.*\)$/.test(s)).join("/")}`));
  const rotos = enlaces.filter(({ href }) => !rutas.has(href.split(/[?#]/)[0]));
  assert.deepEqual(rotos, []);
});

test("Empresa y API keys siguen a la vista, pendientes, en el sidebar y en la barra del móvil", () => {
  for (const archivo of ["ejemplos/sidebar-app.tsx", "ejemplos/barra-inferior-app.tsx"]) {
    const fuente = readFileSync(join(APP, archivo), "utf8");
    for (const label of ["Empresa", "API keys"]) assert.match(fuente, new RegExp(`\\{ label: "${label}", icon: \\w+ \\}`), `${archivo}: ${label}`);
  }
});

test("ningún enlace de la demo apunta a las rutas anteriores, que redirigen con un 308 a las nuevas", async () => {
  assert.deepEqual(enlaces.filter(({ href }) => /^\/ejemplo($|\/)/.test(href)), []);
  const config = readFileSync(join(APP, "..", "..", "next.config.ts"), "utf8");
  const js = ts.transpileModule(config, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const { default: nextConfig } = await import(`data:text/javascript,${encodeURIComponent(js)}`);
  assert.deepEqual(await nextConfig.redirects(), [
    { source: "/ejemplo", destination: "/", permanent: true },
    { source: "/ejemplo/series", destination: "/ejemplos/series", permanent: true },
  ]);
});
