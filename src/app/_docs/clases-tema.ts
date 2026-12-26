/** La clase de cada tamaño del tema, escrita entera para que Tailwind la genere. */
export const CLASES_DE_TEXTO: Record<string, string> = {
  etiqueta: "text-etiqueta",
  control: "text-control",
  campo: "text-campo",
  cuerpo: "text-cuerpo",
  titulo: "text-titulo",
  "titulo-pagina": "text-titulo-pagina",
  metrica: "text-metrica",
  "metrica-texto": "text-metrica-texto",
};

/** Los radios del tema que usa una app, con la clase escrita entera y para qué es. Los demás los rechaza `khipu-ds verificar`. */
export const RADIOS: Record<string, { clase: string; uso: string }> = {
  md: { clase: "rounded-md", uso: "Opciones de una lista y botones dentro de un control." },
  lg: { clase: "rounded-lg", uso: "Campos, selects, áreas de texto y bandas de tabla." },
  xl: { clase: "rounded-xl", uso: "Tarjetas, tablas, popovers, menús, diálogos y toasts." },
  full: { clase: "rounded-full", uso: "Botones, chips, pills, segmentados, ítems de menú, avatares y puntos." },
};
