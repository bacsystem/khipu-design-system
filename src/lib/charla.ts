import { CHARLA } from "@/lib/movimiento";

/** Tiempos de `BurbujaCharla` en milisegundos (los de `CHARLA` salvo que se pasen otros). */
export type TiemposCharla = { -readonly [clave in keyof typeof CHARLA]: number };

/** Fase de la burbuja: piensa (puntos), escribe la frase letra a letra o la deja quieta, completa. */
export type FaseCharla = "pensando" | "escribiendo" | "quieta";

/**
 * Dónde va la charla: la frase, su fase y cuántas letras se ven; `dichas`, cuántas frases dejó completas desde que arrancó
 * (o desde el último salto); `anuncio`, la frase de la región viva, y `anunciar`, si al quedar quieta debe anunciar la
 * frase actual (solo tras un salto, que lo pide quien usa la página).
 */
export type EstadoCharla = { frase: number; fase: FaseCharla; largo: number; dichas: number; anuncio: number; anunciar: boolean };

const letrasDe = (frase: string | undefined) => Array.from(frase ?? "");

/** La cadencia: la de `CHARLA` con lo que se pase encima. Una clave en `undefined` o que no es un número ≥ 0 no pisa la de `CHARLA`. */
export function tiemposCharla(parcial: Partial<TiemposCharla> = {}): TiemposCharla {
  const tiempos: TiemposCharla = { ...CHARLA };
  for (const clave of Object.keys(CHARLA) as (keyof TiemposCharla)[]) {
    const valor = parcial[clave];
    if (typeof valor === "number" && Number.isFinite(valor) && valor >= 0) tiempos[clave] = valor;
  }
  return tiempos;
}

/**
 * Arranca con la primera frase completa y quieta: es lo que renderiza el servidor y lo que ve quien no ejecuta JavaScript o
 * prefiere «reducir movimiento», así que la hidratación no cambia nada. Esa primera frase es la de la región viva.
 */
export function estadoInicialCharla(frases: readonly string[]): EstadoCharla {
  return { frase: 0, fase: "quieta", largo: letrasDe(frases[0]).length, dichas: 1, anuncio: 0, anunciar: false };
}

/** El texto visible: vacío mientras piensa; si no, las letras ya escritas (se corta por letras, no por unidades UTF-16). */
export function textoCharla(frases: readonly string[], { frase, fase, largo }: EstadoCharla): string {
  if (fase === "pensando") return "";
  return letrasDe(frases[frase]).slice(0, largo).join("");
}

/** Lo que lleva la región viva: siempre una frase entera, la última a la que se saltó (o la primera). La charla sola no la cambia. */
export function anuncioCharla(frases: readonly string[], { anuncio }: EstadoCharla): string {
  return frases[anuncio] ?? "";
}

/**
 * Salto pedido por quien usa la página (`avance`): la frase siguiente, en círculo, y la cuenta de frases vuelve a cero para
 * otra tanda de `vueltas`. Con `animar` empieza pensando y se anuncia al quedar completa; sin animación aparece ya completa
 * y se anuncia enseguida.
 */
export function saltarCharla(frases: readonly string[], { frase, anuncio }: EstadoCharla, animar: boolean): EstadoCharla {
  const siguiente = frases.length > 0 ? (frase + 1) % frases.length : 0;
  return animar
    ? { frase: siguiente, fase: "pensando", largo: 0, dichas: 0, anuncio, anunciar: true }
    : { frase: siguiente, fase: "quieta", largo: letrasDe(frases[siguiente]).length, dichas: 1, anuncio: siguiente, anunciar: false };
}

/** La frase recién completada: suma una a la cuenta y, si venía de un salto, pasa a la región viva. */
function quedarQuieta(estado: EstadoCharla): EstadoCharla {
  return { ...estado, fase: "quieta", dichas: estado.dichas + 1, anuncio: estado.anunciar ? estado.frase : estado.anuncio, anunciar: false };
}

/** El estado que sigue: de pensar a la primera letra, una letra más, la frase quieta, y de quieta a pensar la siguiente. */
export function siguienteCharla(frases: readonly string[], estado: EstadoCharla): EstadoCharla {
  const total = letrasDe(frases[estado.frase]).length;
  if (estado.fase === "quieta") {
    const siguiente = frases.length > 0 ? (estado.frase + 1) % frases.length : 0;
    return { ...estado, frase: siguiente, fase: "pensando", largo: 0 };
  }
  if (estado.fase === "pensando") return total > 0 ? { ...estado, fase: "escribiendo", largo: 1 } : quedarQuieta(estado);
  return estado.largo < total ? { ...estado, largo: estado.largo + 1 } : quedarQuieta(estado);
}

/** Cuánto esperar en este estado antes de pasar al siguiente: lo que piensa, cada letra o la pausa con la frase completa. */
export function esperaCharla(estado: EstadoCharla, tiempos: TiemposCharla): number {
  if (estado.fase === "pensando") return tiempos.pensar;
  if (estado.fase === "escribiendo") return tiempos.letra;
  return tiempos.pausa;
}

/** Lo que decide si la charla avanza sola. `vueltas` puede ser `Infinity` (en bucle: entonces la página debe ofrecer `pausada`). */
export type CondicionesCharla = { animar: boolean; enPantalla: boolean; visible: boolean; pausada: boolean; vueltas: number };

/**
 * Si la charla sigue sola: hace falta animación, que la burbuja esté en pantalla, la página visible y no `pausada`. Se
 * detiene quieta, en la frase con que empezó, tras `vueltas` vueltas a todas las frases (WCAG 2.2.2: no se mueve sin fin).
 */
export function charlaCorre(frases: readonly string[], estado: EstadoCharla, { animar, enPantalla, visible, pausada, vueltas }: CondicionesCharla): boolean {
  if (!animar || !enPantalla || !visible || pausada || frases.length === 0) return false;
  return estado.fase !== "quieta" || estado.dichas <= vueltas * frases.length;
}
