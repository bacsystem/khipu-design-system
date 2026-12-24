// Reglas compartidas entre la CLI para consumidores (`cli/verificar.mjs`) y los chequeos del propio kit
// (`scripts/verificar-tipografia.mjs`, `scripts/verificar-alturas.mjs`). Una sola fuente: si cambia una regla, cambia en los dos.
// Los patrones de TIPOGRAFIA y ALTURA se exportan SIN la bandera `g` (se pueden usar con `.test` sin estado); quien necesite todas las
// coincidencias crea `new RegExp(patron.source, "g")`. RECETAS sí lleva `g`: solo se usa con `matchAll`, que no comparte estado.
// Sin dependencias: este archivo viaja en el paquete.

/** Escala tipográfica con nombre (docs/design-system.md §3). `salvoRecetas`: solo se permite en `src/lib/estilos.ts` del kit. */
export const TIPOGRAFIA = [
  { id: "tamano-suelto", patron: /(?<![\w-])text-\[\d+(?:\.\d+)?(?:px|rem|em)\]/, mensaje: "tamaño suelto: usa la escala con nombre (text-etiqueta … text-metrica)" },
  { id: "tamano-tailwind", patron: /(?<![\w-])text-(?:xs|sm|base|lg|xl|2xl|3xl|4xl)(?![\w-])/, mensaje: "tamaño de Tailwind: usa la escala con nombre" },
  { id: "mayusculas", patron: /(?<![\w-])uppercase(?![\w-])/, mensaje: "mayúsculas: solo con las recetas del kit (ROTULO, CABECERA_TABLA)", salvoRecetas: true },
  { id: "tracking-ancho", patron: /(?<![\w-])tracking-(?:wide|wider|widest|\[0\.\d+em\])(?![\w-])/, mensaje: "tracking ancho: solo con las recetas del kit", salvoRecetas: true },
];

/**
 * `cn(RECETA_DE_CONTROL, "…")`: grupo 1 = receta, grupo 2 = argumentos restantes. `CAMPO_BASE` queda fuera: es `CAMPO` sin altura,
 * para áreas de texto (#244).
 */
export const RECETAS = /\bcn\(\s*(CAMPO(?!_BASE\b)\w*|GRUPO_CAMPO|BOTON_\w+|ACCION_\w+|CONTROL_FILTRO)\s*,([^()]*(?:\([^()]*\)[^()]*)*)\)/g;

/** «h-control (32 px)», leyendo `--spacing-control` de `theme.css`: el texto de los avisos no se desfasa del token. */
export function nombreAlturaControl(tema = "") {
  const m = tema.match(/--spacing-control:\s*([\d.]+)(rem|px)\s*;/);
  return m ? `h-control (${Number(m[1]) * (m[2] === "rem" ? 16 : 1)} px)` : "h-control";
}

// `[&…]:` cuyo selector se queda en el propio elemento: tras `&`, solo otro `&`, clases, ids, atributos y pseudo-clases
// (con paréntesis anidados, como `:has(>svg)`). Un combinador (`_`, `>`, `+`, `~`) lleva a otro elemento y no casa
// (por eso los nombres no admiten `_`: en una clase de Tailwind es un espacio). En una lista (`[&:hover,&:focus]`) todos los
// selectores tienen que quedarse en el elemento.
const PARENTESIS = String.raw`\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)`;
const PARTE_PROPIA = String.raw`(?:&|[.#][a-zA-Z0-9-]+|:(?!:|(?:before|after|first-letter|first-line)\b)[a-zA-Z0-9-]+(?:${PARENTESIS})?|\[(?:[^\[\]]|\[[^\[\]]*\])*\])`;
const VARIANTE_PROPIA = String.raw`\[&${PARTE_PROPIA}*(?:,_*&${PARTE_PROPIA}*)*\]:`;
// El principio de una variante que se va a otra caja: un descendiente, un hermano o un pseudo-elemento. Si está en la cadena
// (`[&_svg]:hover:`, `[&_svg]:[&:hover]:`), la altura no es la del control, aunque detrás vengan otras variantes.
const VARIANTE_AJENA = String.raw`\[&${PARTE_PROPIA}*(?:[_>+~]|::|:(?:before|after|first-letter|first-line)\b)`;

/**
 * Clase que fija altura o `size` (todo control mide `h-control`; `h-auto` sí se permite). Grupo 1 = la clase completa.
 * Cuenta cualquier valor distinto de auto/control (`h-9`, `h-[40px]`, `h-(--alto)`, `size-14`). No cuenta `[&_svg]:size-4`: esa clase apunta al icono, no al control.
 * También cuenta una variante arbitraria que apunta al propio control (`[&]:h-40`, #244; `[&:hover]`, `[&.activo]`, `[&&]`,
 * `[&[data-x]]`, #262). No cuenta la que baja a otro elemento (`[&_svg]`, `[&>span]`, `[&~p]`) ni la de un pseudo-elemento (`[&::after]`), tampoco
 * si detrás lleva más variantes.
 */
export const ALTURA = new RegExp(
  `(?<![\\w-]|\\]:(?<!${VARIANTE_PROPIA}))(?<!${VARIANTE_AJENA}[^\\s"'\`]*:)((?:[a-z-]+:)*(?:h|size)-(?!auto\\b|control\\b)(?:\\([^)\\s]*\\)|[^\\s"'\`,)}])+)`,
);
