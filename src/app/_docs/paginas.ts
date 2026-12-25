import { existsSync } from "node:fs";
import { join } from "node:path";
import { ENTRADAS } from "@/app/_docs/catalogo";

/**
 * Las rutas del catálogo que ya tienen su `page.tsx`. Se mira el árbol de `src/app` (en el build, desde el servidor), así
 * activar una página es solo crearla: ningún archivo compartido cambia.
 */
export function rutasPublicadas(): string[] {
  const app = join(/*turbopackIgnore: true*/ process.cwd(), "src/app");
  return ENTRADAS.map((e) => e.href).filter((href) => [join(app, "(docs)", href, "page.tsx"), join(app, href, "page.tsx")].some(existsSync));
}
