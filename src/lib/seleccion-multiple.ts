/** Lógica sin React de la selección múltiple (`SelectCampo` y `Combobox` con `multiple`). */

export type OpcionSeleccionable = { value: string; label: string };

/**
 * Las opciones de los valores elegidos, en el orden de `valor` y sin repetidos. Un valor que no está en el catálogo (p. ej. aún no cargado)
 * se conserva con el propio valor como etiqueta: descartarlo haría que el siguiente cambio lo borrara sin que nadie lo viera.
 */
export function opcionesElegidas<T extends OpcionSeleccionable>(opciones: readonly T[], valor: readonly string[]): (T | OpcionSeleccionable)[] {
  const porValor = new Map(opciones.map((o) => [o.value, o]));
  return [...new Set(valor)].map((v) => porValor.get(v) ?? { value: v, label: v });
}

/** Los primeros `max` elegidos se pintan como chip; el resto se cuenta en «+N». `max` es fijo: no se mide cuántos caben. */
export function repartirChips<T>(elegidos: readonly T[], max: number): { visibles: T[]; ocultos: T[] } {
  const tope = Math.max(0, Math.trunc(max) || 0);
  return { visibles: elegidos.slice(0, tope), ocultos: elegidos.slice(tope) };
}

type TeclaBuscador = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  currentTarget: { value: string };
  /** De base-ui: su propio manejador no corre. */
  preventBaseUIHandler: () => void;
};

/**
 * Retroceso en el buscador vacío con elegidos ocultos tras «+N»: base-ui quita el último chip **pintado**, que entonces no es el último elegido,
 * así que aquí se quita el último de verdad. En cualquier otro caso no hace nada y la tecla sigue su curso.
 */
export function retrocederEnBuscador(tecla: TeclaBuscador, valores: readonly string[], ocultos: number, onCambio?: (valores: string[]) => void): void {
  if (tecla.key !== "Backspace" || tecla.ctrlKey || tecla.metaKey || tecla.altKey || tecla.shiftKey) return;
  if (tecla.currentTarget.value !== "" || ocultos === 0) return;
  tecla.preventBaseUIHandler();
  onCambio?.(valores.slice(0, -1));
}

/**
 * Si un cambio de base-ui en la selección múltiple se acepta. Con la lista cerrada, Escape mandaría `[]`: un gesto de «cerrar» no vacía todo lo elegido.
 * Al rechazarlo se cancela y se deja seguir la tecla, para que un diálogo que contiene el campo se cierre con ese mismo Escape.
 */
export function aceptaCambioMultiple(detalles: { reason: string; cancel: () => void; allowPropagation: () => void }): boolean {
  if (detalles.reason !== "escape-key") return true;
  detalles.cancel();
  detalles.allowPropagation();
  return false;
}
