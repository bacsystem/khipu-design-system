"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { CaretDownIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { FOCO } from "@/lib/estilos";
import { PESO_ICONO_FUNCIONAL } from "@/lib/iconos";
import { cn } from "@/lib/utils";

export type ItemAcordeon = { id: string; titulo: ReactNode; detalle?: ReactNode; contenido: ReactNode };

/** Acordeón de secciones plegables (FAQ, configuración avanzada, historial). Varios abiertos a la vez con `multiple`. */
export function Acordeon({ items, defaultAbiertos = [], multiple = false, className }: { items: ItemAcordeon[]; defaultAbiertos?: string[]; multiple?: boolean; className?: string }) {
  return (
    <AccordionPrimitive.Root defaultValue={defaultAbiertos} multiple={multiple} className={cn("divide-y divide-border rounded-[14px] bg-secondary", className)}>
      {items.map((it) => (
        <AccordionPrimitive.Item key={it.id} value={it.id}>
          <AccordionPrimitive.Header>
            <AccordionPrimitive.Trigger className={cn("group flex w-full items-center gap-3 rounded-[14px] px-4 py-3 text-left", FOCO)}>
              <span className="min-w-0 flex-1">
                <span className="block text-cuerpo font-semibold text-foreground">{it.titulo}</span>
                {it.detalle ? <span className="block text-etiqueta text-texto-terciario">{it.detalle}</span> : null}
              </span>
              <CaretDownIcon weight={PESO_ICONO_FUNCIONAL} aria-hidden className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-(--duracion-media) motion-safe:ease-salida group-data-panel-open:rotate-180" />
            </AccordionPrimitive.Trigger>
          </AccordionPrimitive.Header>
          {/* Sin duración de animación: la regla global de «reducir movimiento» se la pondría y base-ui avisa de que hay transición y animación (#162). */}
          <AccordionPrimitive.Panel className="h-(--accordion-panel-height) overflow-hidden text-control text-muted-foreground data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-(--duracion-media) motion-safe:ease-salida [animation-duration:0s]!">
            <div className="px-4 pb-4">{it.contenido}</div>
          </AccordionPrimitive.Panel>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
