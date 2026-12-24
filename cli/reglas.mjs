// Reglas compartidas entre la CLI para consumidores (`cli/verificar.mjs`) y los chequeos del propio kit
// (`scripts/verificar-tipografia.mjs`, `scripts/verificar-alturas.mjs`). Una sola fuente: si cambia una regla, cambia en los dos.
// Los patrones de TIPOGRAFIA se exportan SIN la bandera `g` (se pueden usar con `.test` sin estado); quien necesite todas las
// coincidencias crea `new RegExp(patron.source, "g")`. La altura no es un patrón sino `alturasFijas`. RECETAS sí lleva `g`: solo se usa con `matchAll`, que no comparte estado.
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

// Altura de un control: se lee cada clase como `variante:…:utilidad`, en una sola pasada (sin retroceso, también con clases absurdas).

/** `!h-9`, `size-14`, `h-[40px]`, `h-(--alto)`; `h-auto` y `h-control` sí se permiten. */
const ES_ALTURA = /^!?(?:h|size)-(?!auto\b|control\b)(?:\([^)\s]*\)|[^\s"'`,)}])+/;

/** Parte `clases` (el texto de un `className` o los argumentos de un `cn`) en listas `[...variantes, utilidad]`. */
function* clasesPorPartes(clases) {
  let partes = [];
  let actual = "";
  let corchetes = 0;
  let parentesis = 0; // solo los de un valor de Tailwind, `-(…)`: `size-(length:--x)`
  let comilla = ""; // abierta tras `=` dentro de `[...]`: `[&[data-x='a']]`; cualquier otra comilla separa clases
  for (let i = 0; i <= clases.length; i++) {
    const c = clases[i] ?? " ";
    const esComilla = c === '"' || c === "'" || c === "`";
    if (esComilla && corchetes > 0 && (comilla === c || (!comilla && clases[i - 1] === "="))) comilla = comilla ? "" : c;
    else if (/\s/.test(c) || (esComilla && !comilla)) {
      if (actual) yield [...partes, actual];
      partes = [];
      actual = "";
      corchetes = 0;
      parentesis = 0;
      comilla = "";
      continue;
    } else if (c === "[") corchetes++;
    else if (c === "]" && corchetes > 0) corchetes--;
    else if (c === "(" && (parentesis > 0 || clases[i - 1] === "-")) parentesis++;
    else if (c === ")" && parentesis > 0) parentesis--;
    else if (c === ":" && corchetes === 0 && parentesis === 0) {
      partes.push(actual);
      actual = "";
      continue;
    }
    actual += c;
  }
}

/** Parte un selector por los caracteres de `separadores` que no estén dentro de `()` o `[]`. `\_` es un guion bajo literal. */
function partirSelector(selector, separadores) {
  const trozos = [""];
  let nivel = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === "\\") {
      while (selector[i + 1] === "\\") i++;
      i++;
      trozos[trozos.length - 1] += "x";
      continue;
    }
    if (c === "(" || c === "[") nivel++;
    else if (c === ")" || c === "]") nivel--;
    if (nivel === 0 && separadores.includes(c)) trozos.push("");
    else trozos[trozos.length - 1] += c;
  }
  return trozos;
}

/** `&` es el sujeto (el último compuesto, fuera de paréntesis y corchetes) y no es un pseudo-elemento. */
function apuntaAlElemento(selector) {
  const sujeto = partirSelector(selector, "_>+~").filter(Boolean).at(-1) ?? "";
  const fuera = sujeto.replace(/\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|\[(?:[^\[\]]|\[[^\[\]]*\])*\]/g, "");
  return fuera.includes("&") && !/::|:(?:before|after|first-letter|first-line)\b/.test(fuera);
}

/**
 * Si la variante sigue hablando del propio control. No: `*:` y `**:` (hijos) y el selector arbitrario que baja a un descendiente, va
 * a un hermano o a un pseudo-elemento. Sí: las variantes con nombre (`md:`, `data-[x]:`, `aria-*:`, `has-[…]:`, `group-*:`, `peer-*:`),
 * las reglas `[@…]` y `[.foo_&]`. En una lista (`[&:hover,&:focus]`) todos los selectores tienen que quedarse en el control.
 */
function seQuedaEnElControl(variante) {
  if (variante === "*" || variante === "**") return false;
  if (!variante.startsWith("[") || variante.startsWith("[@")) return true;
  return partirSelector(variante.slice(1, -1), ",").every(apuntaAlElemento);
}

/**
 * Las clases de `clases` que fijan la altura o el `size` del propio control (todo control mide `h-control`). Cada una se devuelve con
 * las variantes simples que la preceden (`md:hover:h-9`; `data-[x]:h-9` y `[&]:h-9` dan `h-9`): es la clave que guarda la baseline.
 * Basta una variante que lleve a otra caja en la cadena (`[&_svg]:hover:size-4`) para que no cuente.
 */
export function alturasFijas(clases) {
  const halladas = [];
  for (const partes of clasesPorPartes(clases)) {
    // Restos de código pegados a la clase (`${base}`, `{`, `(`), que no son parte de ella.
    partes[0] = partes[0].replace(/^(?:\$\{[^{}]*\}|[{}(),;?$])+/, "");
    const variantes = partes.slice(0, -1);
    const altura = partes.at(-1).match(ES_ALTURA)?.[0];
    if (!altura || !variantes.every(seQuedaEnElControl)) continue;
    if (altura.startsWith("!")) {
      halladas.push(altura.slice(1));
      continue;
    }
    let simples = variantes.length;
    while (simples > 0 && /^[a-z-]+$/.test(variantes[simples - 1])) simples--;
    halladas.push([...variantes.slice(simples), altura].join(":"));
  }
  return halladas;
}
