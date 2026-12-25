"use client";

import { m, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";
import { useNaceQuieto } from "@/components/datos/nace-quieto";
import { MovimientoLocal } from "@/components/movimiento";
import { CURVA_SALIDA, DURACION } from "@/lib/movimiento";

/** @internal Lo usa quien ya lo importaba de aquí; vive en `./nace-quieto`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001). */
export { useNaceQuieto };

/**
 * Con «reducir movimiento» el trazo se ve en su estado final desde el HTML del servidor, antes de hidratar (#212). El final va en
 * `--trazo-final` (1 = completo): es el mismo `stroke-dasharray` que Motion escribe al terminar. `!` porque Motion pinta el inicial en línea.
 *
 * @internal Lo usa `GraficoAnillos`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `TrazoAnimado`.
 */
export const TRAZO_SIN_MOVIMIENTO = "motion-reduce:[stroke-dasharray:calc(var(--trazo-final)*1px)_1px]!";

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
      className={TRAZO_SIN_MOVIMIENTO}
      style={{ "--trazo-final": 1 } as CSSProperties}
      // `initial` no puede depender solo de `reducir`: el servidor no conoce la preferencia (#161).
      initial={quieto ? false : { pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={reducir ? { duration: 0 } : { duration: DURACION.trazo, ease: CURVA_SALIDA, delay: retraso }}
    />
    </MovimientoLocal>
  );
}
