import { CHARLA } from "@/lib/movimiento";

/** Tiempos de `BurbujaCharla` en milisegundos (los de `CHARLA` salvo que se pasen otros). */
export type TiemposCharla = { [clave in keyof typeof CHARLA]: number };

/** Fase de la burbuja: piensa (puntos), escribe la frase letra a letra o la deja quieta, completa. */
export type FaseCharla = "pensando" | "escribiendo" | "quieta";

/** Dónde va la charla: la frase, su fase y cuántas letras se ven. */
export type EstadoCharla = { frase: number; fase: FaseCharla; largo: number };

const letrasDe = (frase: string | undefined) => Array.from(frase ?? "");

/**
 * Arranca con la primera frase completa y quieta: es lo que renderiza el servidor y lo que ve quien no ejecuta JavaScript o
 * prefiere «reducir movimiento», así que la hidratación no cambia nada.
 */
export function estadoInicialCharla(frases: readonly string[]): EstadoCharla {
  return { frase: 0, fase: "quieta", largo: letrasDe(frases[0]).length };
}

/** El texto visible: vacío mientras piensa; si no, las letras ya escritas (se corta por letras, no por unidades UTF-16). */
export function textoCharla(frases: readonly string[], { frase, fase, largo }: EstadoCharla): string {
  if (fase === "pensando") return "";
  return letrasDe(frases[frase]).slice(0, largo).join("");
}

/** La frase siguiente, en círculo. Con `animar` empieza pensando; sin animación aparece ya completa. */
export function saltarCharla(frases: readonly string[], { frase }: EstadoCharla, animar: boolean): EstadoCharla {
  const siguiente = frases.length > 0 ? (frase + 1) % frases.length : 0;
  return animar
    ? { frase: siguiente, fase: "pensando", largo: 0 }
    : { frase: siguiente, fase: "quieta", largo: letrasDe(frases[siguiente]).length };
}

/** El estado que sigue: de pensar a la primera letra, una letra más, la frase quieta, y de quieta a pensar la siguiente. */
export function siguienteCharla(frases: readonly string[], estado: EstadoCharla): EstadoCharla {
  const total = letrasDe(frases[estado.frase]).length;
  if (estado.fase === "quieta") return saltarCharla(frases, estado, true);
  if (estado.fase === "pensando") return total > 0 ? { ...estado, fase: "escribiendo", largo: 1 } : { ...estado, fase: "quieta" };
  return estado.largo < total ? { ...estado, largo: estado.largo + 1 } : { ...estado, fase: "quieta" };
}

/** Cuánto esperar en este estado antes de pasar al siguiente: lo que piensa, cada letra o la pausa con la frase completa. */
export function esperaCharla(estado: EstadoCharla, tiempos: TiemposCharla): number {
  if (estado.fase === "pensando") return tiempos.pensar;
  if (estado.fase === "escribiendo") return tiempos.letra;
  return tiempos.pausa;
}
