"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { XIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { ANIMACION_POPUP, OBJETIVO_TACTIL } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const Popover = PopoverPrimitive.Root;
const PopoverTrigger = PopoverPrimitive.Trigger;
const PopoverClose = PopoverPrimitive.Close;

/**
 * Popup flotante para filtros avanzados, ayuda contextual con acciones o cualquier contenido rico que no
 * quepa en un `Tooltip` (ese es solo texto). Misma familia visual que `SelectContent`/`ComboboxPopup`.
 * `<Popover><PopoverTrigger render={<button/>}>Filtros</PopoverTrigger><PopoverContent>…</PopoverContent></Popover>`
 */
function PopoverContent({
  children,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  className,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<PopoverPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset">) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50">
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "w-72 rounded-xl bg-popover p-3.5 text-popover-foreground shadow-md ring-1 ring-border outline-none",
            ANIMACION_POPUP,
            className,
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

/** Cabecera opcional del popover: título + descripción a la izquierda, cerrar a la derecha. */
function PopoverHeader({
  titulo,
  descripcion,
  conCierre = true,
  etiquetaCerrar = "Cerrar",
  className,
}: {
  titulo: ReactNode;
  descripcion?: ReactNode;
  conCierre?: boolean;
  /** El nombre accesible del botón de cerrar (con `conCierre`); por defecto «Cerrar». */
  etiquetaCerrar?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-2.5 flex items-start justify-between gap-2", className)}>
      <div className="min-w-0">
        <PopoverPrimitive.Title className="text-cuerpo font-semibold text-foreground">{titulo}</PopoverPrimitive.Title>
        {descripcion ? <PopoverPrimitive.Description className="mt-0.5 text-control text-muted-foreground">{descripcion}</PopoverPrimitive.Description> : null}
      </div>
      {conCierre ? (
        <PopoverClose aria-label={etiquetaCerrar} className={cn(OBJETIVO_TACTIL, "shrink-0 rounded p-0.5 text-muted-foreground/70 transition-colors hover:bg-secondary hover:text-foreground")}>
          <XIcon weight="bold" className="size-3.5" />
        </PopoverClose>
      ) : null}
    </div>
  );
}

export { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverClose };
