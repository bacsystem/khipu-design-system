"use client";

import { m, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { useNaceQuieto } from "@/components/datos/nace-quieto";
import { MovimientoLocal } from "@/components/movimiento";
import { PESO_ICONO, type IconoComponente } from "@/lib/iconos";
import { CURVA_SALIDA, DURACION, FLOTACION } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

const BASE = "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-control font-semibold whitespace-nowrap shadow-elevada ring-1";
const TONOS = {
  /** Tarjeta: el chip de siempre sobre una ilustración. */
  normal: { chip: "bg-card text-card-foreground ring-border", icono: "text-acento-superficie-texto" },
  /** Acento pleno de la paleta en los dos temas (par `--acento-texto`/`--acento`, ya verificado). */
  destacado: { chip: "bg-acento text-acento-texto ring-acento", icono: "text-acento-texto" },
} as const;

/** Cuánto crece al «latir» (un `pulso` nuevo): de 0,7 a 1,12 y vuelve a 1. */
const LATIDO = [0.7, 1.12, 1];

/**
 * Chip elevado que flota sobre una ilustración o una escena (p. ej. «Respuesta correcta» junto a una mascota). Sube y baja
 * despacio (`FLOTACION`); `desfase` (s) corre su vaivén para que varios chips no floten al unísono. Cada `pulso` nuevo lo
 * hace latir una vez, para acompañar un evento (un acierto). Con «reducir movimiento» queda quieto.
 *
 * Es contenido visible, no un control: si el chip informa algo importante, dilo también en el texto de la página. `icono`
 * es decorativo. La posición (absoluta, en la escena) la pone quien lo usa con `className`.
 */
export function ChipFlotante({
  icon: Icono,
  children,
  destacado = false,
  desfase = 0,
  pulso,
  className,
}: {
  icon?: IconoComponente;
  children: ReactNode;
  destacado?: boolean;
  desfase?: number;
  pulso?: number;
  className?: string;
}) {
  const reducir = useReducedMotion();
  const quieto = useNaceQuieto(reducir);
  const tono = TONOS[destacado ? "destacado" : "normal"];
  return (
    <MovimientoLocal>
      <m.span
        data-slot="chip-flotante"
        className={cn("inline-flex", className)}
        animate={reducir ? undefined : { y: [0, -FLOTACION.amplitud, 0] }}
        transition={{ duration: FLOTACION.duracion, ease: "easeInOut", repeat: Infinity, delay: -desfase }}
      >
        <m.span
          // Remontar con cada pulso repite el latido; sin pulso no late. `initial` no puede depender de «reducir movimiento»: el servidor no conoce la preferencia
          // y el HTML no coincidiría al hidratar. Al hidratar solo se acorta la `transition`, y el chip salta a su tamaño
          // final; montado ya en el cliente (`quieto`) nace en él, sin un fotograma a 0,7.
          key={pulso ?? "quieto"}
          className={cn(BASE, tono.chip)}
          initial={pulso && !quieto ? { scale: LATIDO[0] } : false}
          animate={pulso ? { scale: LATIDO.slice(1) } : undefined}
          transition={reducir ? { duration: 0 } : { duration: DURACION.trazo, ease: CURVA_SALIDA }}
        >
          {Icono ? <Icono aria-hidden weight={PESO_ICONO} className={cn("size-4 shrink-0", tono.icono)} /> : null}
          {children}
        </m.span>
      </m.span>
    </MovimientoLocal>
  );
}
