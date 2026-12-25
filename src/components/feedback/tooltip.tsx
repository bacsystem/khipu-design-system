"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ReactNode } from "react";
import { BORDE_FORZADO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/**
 * Tooltip real (reemplaza al `title` nativo cuando importa la consistencia visual).
 * `<Tooltip texto="Exportar reporte: próximamente"><button …/></Tooltip>` — el hijo debe aceptar ref y props (elementos nativos o componentes con `render`).
 */
export function Tooltip({
  texto,
  children,
  lado = "top",
  className,
}: {
  texto: ReactNode;
  children: React.ReactElement;
  lado?: "top" | "bottom" | "left" | "right";
  className?: string;
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={300} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={lado} sideOffset={6} className="isolate z-50">
          <TooltipPrimitive.Popup
            className={cn(
              "max-w-64 rounded-lg bg-foreground px-2.5 py-1.5 text-etiqueta leading-snug text-background shadow-md",
              "origin-(--transform-origin) transition-[opacity,transform] duration-(--duracion-rapida) data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
              BORDE_FORZADO,
              className,
            )}
          >
            {texto}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

/** Ponlo una vez en la app para que los tooltips compartan retardo y se abran al instante entre vecinos. */
export const TooltipProvider = TooltipPrimitive.Provider;
