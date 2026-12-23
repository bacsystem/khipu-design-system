/** Lógica de `GrupoCasillas`: el estado de «seleccionar todos» y lo que hace al pulsarlo. Pura, sin React. */
export type OpcionMarcable<T extends string = string> = { valor: T; disabled?: boolean };

/**
 * Estado de la casilla padre, sobre **todas** las opciones (también las deshabilitadas, que se ven): marcada con todas elegidas,
 * indeterminada con solo algunas. Un valor que no está en `opciones` no cuenta.
 */
export function estadoPadre<T extends string>(opciones: readonly OpcionMarcable<T>[], valor: readonly T[]): { marcado: boolean; indeterminado: boolean } {
  const elegidos = new Set(valor);
  const cuantas = opciones.filter((o) => elegidos.has(o.valor)).length;
  return { marcado: cuantas > 0 && cuantas === opciones.length, indeterminado: cuantas > 0 && cuantas < opciones.length };
}

/** La selección en el orden de `opciones`, sin repetidos; lo que no está en ellas (catálogo filtrado o aún sin cargar) queda al final. */
export function ordenarSeleccion<T extends string>(opciones: readonly OpcionMarcable<T>[], valor: readonly T[]): T[] {
  const pendientes = new Set(valor);
  const enOrden = opciones.map((o) => o.valor).filter((v) => pendientes.delete(v));
  return [...enOrden, ...pendientes];
}

/**
 * Lo que queda al pulsar «seleccionar todos»: si falta alguna opción habilitada, se marcan todas; si ya están, se desmarcan.
 * Las deshabilitadas conservan su estado, igual que los valores que no están en `opciones`.
 */
export function alternarTodas<T extends string>(opciones: readonly OpcionMarcable<T>[], valor: readonly T[]): T[] {
  const habilitadas = opciones.filter((o) => !o.disabled).map((o) => o.valor);
  const elegidos = new Set(valor);
  const marcar = habilitadas.some((v) => !elegidos.has(v));
  for (const v of habilitadas) {
    if (marcar) elegidos.add(v);
    else elegidos.delete(v);
  }
  return ordenarSeleccion(opciones, [...elegidos]);
}
