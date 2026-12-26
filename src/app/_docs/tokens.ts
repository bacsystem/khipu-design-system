import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Lee los tokens de `src/styles` (en el build, desde el servidor): las páginas de Fundamentos pintan estos valores, así no
 * hay una copia que se quede atrás.
 */
export function leerEstilos(archivo: "tokens.css" | "theme.css"): string {
  return readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), "src/styles", archivo), "utf8");
}

/** Las custom properties (`--nombre: valor;`) de `css`, en orden; si un nombre se repite, gana el último. */
export function declaraciones(css: string): Map<string, string> {
  const sinComentarios = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return new Map([...sinComentarios.matchAll(/--([\w-]+)\s*:\s*([^;{}]+);/g)].map((m) => [m[1], m[2].trim()]));
}

/** El contenido del primer bloque cuyo selector es exactamente `selector` (`:root`, `.dark`). Sin bloques anidados. */
export function bloque(css: string, selector: string): string {
  const escapado = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hallado = css.match(new RegExp(`^${escapado} \\{([^}]*)\\}`, "m"));
  if (!hallado) throw new Error(`No hay ningún bloque «${selector}»`);
  return hallado[1];
}

export type TokenColor = { nombre: string; claro: string; oscuro?: string };

/** Los colores que Tailwind expone como utilidad (`--color-x: var(--x)` del tema), con su valor en claro y en oscuro. */
export function tokensDeColor(tema: string = leerEstilos("theme.css"), tokens: string = leerEstilos("tokens.css")): TokenColor[] {
  const claro = declaraciones(bloque(tokens, ":root"));
  const oscuro = declaraciones(bloque(tokens, ".dark"));
  return [...declaraciones(tema)]
    .filter(([nombre, valor]) => nombre.startsWith("color-") && valor === `var(--${nombre.slice("color-".length)})`)
    .map(([nombre]) => nombre.slice("color-".length))
    .filter((nombre) => claro.has(nombre))
    .map((nombre) => ({ nombre, claro: claro.get(nombre) as string, oscuro: oscuro.get(nombre) }));
}

/** Los tokens de una familia del tema (`text`, `radius`, `spacing`), sin sus modificadores (`--text-x--line-height`). */
export function familia(prefijo: string, css: string = leerEstilos("theme.css")): Array<{ nombre: string; valor: string }> {
  return [...declaraciones(css)]
    .filter(([nombre]) => nombre.startsWith(`${prefijo}-`) && !nombre.includes("--"))
    .map(([nombre, valor]) => ({ nombre: nombre.slice(prefijo.length + 1), valor }));
}

/** Los pares [texto, fondo] que mide `npm run check:contraste`, sin los `--`. */
export function paresDeContraste(): Array<[string, string]> {
  const pares: Array<[string, string]> = JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), "scripts/pares-contraste.json"), "utf8"));
  return pares.map(([texto, fondo]) => [texto.slice(2), fondo.slice(2)]);
}
