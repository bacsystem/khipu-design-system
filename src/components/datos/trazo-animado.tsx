"use client";

import { m, useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";
import { MovimientoLocal } from "@/components/movimiento";
import { CURVA_SALIDA, DURACION } from "@/lib/movimiento";

const sinSuscripcion = () => () => {};
const siempre = () => true;
const nunca = () => false;

/**
 * Si un elemento animado debe nacer ya en su estado final (`initial={false}`): con «reducir movimiento» y montado en el cliente. En el
 * servidor y al hidratar es `false` aunque el usuario tenga la preferencia: el HTML tiene que coincidir. Solo decide `initial`; la
 * `transition` se acorta con `useReducedMotion()`, que al hidratar ya vale lo real cuando Motion arranca la animación.
 *
 * @internal Lo comparten los gráficos; no es API del kit.
 */
export function useNaceQuieto(reducir: boolean | null): boolean {
  // Al hidratar React usa el tercer argumento (el del servidor); en un montaje de cliente, el segundo.
  const enCliente = useSyncExternalStore(sinSuscripcion, siempre, nunca);
  return enCliente && reducir === true;
}

/**
 * Trazo SVG que se dibuja al montarse (`pathLength` 0 → 1). Es de cliente para que `Sparkline` (Server Component) y los
 * gráficos lo usen. Con «reducir movimiento» aparece completo. `retraso` en segundos, para escalonar varias series.
 */
export function TrazoAnimado({ d, stroke, strokeWidth = 2, retraso = 0 }: { d: string; stroke: string; strokeWidth?: number; retraso?: number }) {
  const reducir = useReducedMotion();
  const quieto = useNaceQuieto(reducir);
  return (
    <MovimientoLocal>
    <m.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeLinecap="round"
      // `initial` no puede depender solo de `reducir`: el servidor no conoce la preferencia (#161).
      initial={quieto ? false : { pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={reducir ? { duration: 0 } : { duration: DURACION.trazo, ease: CURVA_SALIDA, delay: retraso }}
    />
    </MovimientoLocal>
  );
}
