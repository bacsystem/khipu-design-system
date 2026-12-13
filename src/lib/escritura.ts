import { ESCRITURA } from "@/lib/movimiento";

/** Tiempos de `TextoEscritura` en milisegundos (los de `ESCRITURA` salvo que se pasen otros). */
export type TiemposEscritura = { [clave in keyof typeof ESCRITURA]: number };

/** Dónde va la animación: la palabra, cuántas letras se ven y si se está borrando. */
export type EstadoEscritura = { palabra: number; largo: number; borrando: boolean };

const letrasDe = (palabra: string) => Array.from(palabra);

/**
 * Arranca con la última palabra ya escrita: es lo que ve quien no ejecuta JavaScript o prefiere «reducir movimiento», y
 * lo que renderiza el servidor, así que la hidratación no cambia nada.
 */
export function estadoInicialEscritura(palabras: readonly string[]): EstadoEscritura {
  const palabra = palabras.length - 1;
  return { palabra, largo: letrasDe(palabras[palabra] ?? "").length, borrando: false };
}

/** El texto visible en ese estado. Se corta por letras (no por unidades UTF-16), así «técnico» nunca se parte. */
export function textoEscritura(palabras: readonly string[], { palabra, largo }: EstadoEscritura): string {
  return letrasDe(palabras[palabra] ?? "").slice(0, largo).join("");
}

/** El estado que sigue: una letra más, la pausa terminada (empieza a borrar), una letra menos o la palabra siguiente (en círculo). */
export function siguienteEscritura(palabras: readonly string[], estado: EstadoEscritura): EstadoEscritura {
  const { palabra, largo, borrando } = estado;
  const total = letrasDe(palabras[palabra] ?? "").length;
  if (!borrando) return largo < total ? { ...estado, largo: largo + 1 } : { palabra, largo: Math.max(total - 1, 0), borrando: true };
  if (largo > 0) return { ...estado, largo: largo - 1 };
  const siguiente = (palabra + 1) % palabras.length;
  return { palabra: siguiente, largo: Math.min(1, letrasDe(palabras[siguiente]).length), borrando: false };
}

/** Cuánto esperar en este estado antes de pasar al siguiente: por letra, o la pausa cuando la palabra está completa. */
export function esperaEscritura(palabras: readonly string[], { palabra, largo, borrando }: EstadoEscritura, tiempos: TiemposEscritura): number {
  if (borrando) return tiempos.borrar;
  if (largo < letrasDe(palabras[palabra] ?? "").length) return tiempos.teclear;
  return palabra === palabras.length - 1 ? tiempos.pausaFinal : tiempos.pausa;
}

/**
 * El motor de la animación: guarda dónde va y avanza con temporizadores. `iniciar` arranca desde la posición actual (no
 * desde el principio) y devuelve con qué detenerlo; así cambiar los `tiempos` solo cambia la cadencia: la palabra
 * visible sigue donde estaba.
 */
export function crearEscritor(palabras: readonly string[], alCambiar: (estado: EstadoEscritura) => void) {
  let actual = estadoInicialEscritura(palabras);
  return {
    get estado() {
      return actual;
    },
    iniciar(tiempos: TiemposEscritura): () => void {
      let temporizador: ReturnType<typeof setTimeout>;
      const avanzar = () => {
        actual = siguienteEscritura(palabras, actual);
        alCambiar(actual);
        temporizador = setTimeout(avanzar, esperaEscritura(palabras, actual, tiempos));
      };
      temporizador = setTimeout(avanzar, esperaEscritura(palabras, actual, tiempos));
      return () => clearTimeout(temporizador);
    },
  };
}
