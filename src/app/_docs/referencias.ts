/** Nombres cortos que están en más de un sitio del registro: el CLI pide entonces la clave completa. */
export const NOMBRES_AMBIGUOS = ["calendario", "grupo-casillas", "movimiento", "rail"];

/** El comando que copia esos módulos (rutas bajo `src/components`) a un proyecto. */
export function comandoAdd(modulos: string[]): string {
  const nombres = modulos.map((m) => {
    const nombre = m.split("/").at(-1) ?? m;
    return NOMBRES_AMBIGUOS.includes(nombre) ? `components/${m}` : nombre;
  });
  return `npx github:bacsystem/khipu-design-system add ${nombres.join(" ")}`;
}

/** El ancla que GitHub da a un título de Markdown. */
export function anclaDeSeccion(titulo: string): string {
  return titulo
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}
