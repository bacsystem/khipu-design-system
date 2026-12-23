// La app de ejemplo no enlaza a rutas que no existen (#109): todo `href` interno escrito en `src/app` tiene su `page.tsx`.
// Lo que aún no existe se muestra pendiente (ítem sin `href`, «próximamente»), no como un enlace a un 404.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "src", "app");
const fuentes = readdirSync(APP, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => join(APP, f));

// `href="/x"`, `href: "/x"`, `href={"/x"}` y los `prefijo` de las migas. Los externos (`https://…`) no empiezan por `/`.
const ENLACE = /\b(?:href|prefijo)\s*[:=]\s*\{?\s*["'`](\/[^"'`]*)["'`]/g;
const enlaces = fuentes.flatMap((ruta) => [...readFileSync(ruta, "utf8").matchAll(ENLACE)].map((m) => ({ archivo: relative(APP, ruta), href: m[1] })));

test("el escaneo encuentra los enlaces de la navegación de ejemplo", () => {
  for (const archivo of ["ejemplo/sidebar-app.tsx", "ejemplo/barra-inferior-app.tsx", "ejemplo/layout.tsx", "ejemplo/galeria.tsx"]) {
    assert.ok(enlaces.some((e) => e.archivo === archivo), archivo);
  }
});

test("ningún href interno de la app de ejemplo apunta a una ruta sin página", () => {
  const rotos = enlaces.filter(({ href }) => !existsSync(join(APP, href.split(/[?#]/)[0], "page.tsx")));
  assert.deepEqual(rotos, []);
});

test("Empresa y API keys siguen a la vista, pendientes, en el sidebar y en la barra del móvil", () => {
  for (const archivo of ["ejemplo/sidebar-app.tsx", "ejemplo/barra-inferior-app.tsx"]) {
    const fuente = readFileSync(join(APP, archivo), "utf8");
    for (const label of ["Empresa", "API keys"]) assert.match(fuente, new RegExp(`\\{ label: "${label}", icon: \\w+ \\}`), `${archivo}: ${label}`);
  }
});
