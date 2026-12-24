"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { CaretDownIcon } from "@phosphor-icons/react";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { FOCO } from "@/lib/estilos";
import { PESO_ICONO_FUNCIONAL } from "@/lib/iconos";
import { devolverFocoAlCerrar } from "@/lib/navegacion";
import { cn } from "@/lib/utils";

export type ColapsableProps = {
  /** Texto del disparador («Más filtros», «Detalle técnico»). Una sola línea: si no cabe, se recorta. */
  titulo: ReactNode;
  children: ReactNode;
  /** Modo controlado: úsalo junto con `onCambio`. */
  abierto?: boolean;
  /** Modo no controlado: si arranca abierto. */
  defaultAbierto?: boolean;
  onCambio?: (abierto: boolean) => void;
  className?: string;
};

/**
 * Bloque plegable suelto, con su propio disparador (para varias secciones en una tarjeta, `Acordeon`).
 * El contenido sigue montado al cerrar (`hidden`): lo escrito en sus campos no se pierde y se envía con el formulario.
 */
export function Colapsable({ titulo, children, abierto, defaultAbierto = false, onCambio, className }: ColapsableProps) {
  const disparador = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Solo en modo controlado se puede cerrar con el foco dentro; sin control, cierra el disparador, que ya lo tiene.
  useLayoutEffect(() => devolverFocoAlCerrar(abierto, panel.current, disparador.current), [abierto]);
  return (
    <CollapsiblePrimitive.Root open={abierto} defaultOpen={defaultAbierto} onOpenChange={(siguiente) => onCambio?.(siguiente)} className={cn("min-w-0", className)}>
      <CollapsiblePrimitive.Trigger ref={disparador} className={cn("group/colapsable inline-flex h-control max-w-full items-center gap-1.5 rounded-full px-2 text-control font-medium text-foreground transition-colors duration-(--duracion-rapida) ease-salida hover:bg-secondary", FOCO)}>
        <span className="truncate">{titulo}</span>
        <CaretDownIcon weight={PESO_ICONO_FUNCIONAL} aria-hidden className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-(--duracion-media) motion-safe:ease-salida group-data-panel-open/colapsable:rotate-180" />
      </CollapsiblePrimitive.Trigger>
      {/* Sin duración de animación: la regla global de «reducir movimiento» se la pondría y base-ui avisa de que hay transición y animación (#162). */}
      <CollapsiblePrimitive.Panel ref={panel} keepMounted className="h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-(--duracion-media) motion-safe:ease-salida [animation-duration:0s]!">
        {/* El margen interior deja sitio al anillo de foco de los controles: `overflow-hidden` lo recortaría. */}
        <div className="px-2 pt-2 pb-1">{children}</div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}
