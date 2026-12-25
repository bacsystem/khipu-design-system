"use client";

import { useSyncExternalStore } from "react";

const sinSuscripcion = () => () => {};
const siempre = () => true;
const nunca = () => false;

/**
 * Si un elemento animado debe nacer ya en su estado final (`initial={false}`): con «reducir movimiento» y montado en el cliente. En el
 * servidor y al hidratar es `false` aunque el usuario tenga la preferencia: el HTML tiene que coincidir. Solo decide `initial`; la
 * `transition` se acorta con `useReducedMotion()`, que al hidratar ya vale lo real cuando Motion arranca la animación.
 *
 * @internal Lo usan `TrazoAnimado`, los gráficos y `ChipFlotante`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001).
 */
export function useNaceQuieto(reducir: boolean | null): boolean {
  // Al hidratar React usa el tercer argumento (el del servidor); en un montaje de cliente, el segundo.
  const enCliente = useSyncExternalStore(sinSuscripcion, siempre, nunca);
  return enCliente && reducir === true;
}
