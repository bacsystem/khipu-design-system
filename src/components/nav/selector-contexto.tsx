"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CaretUpDownIcon, CheckIcon } from "@phosphor-icons/react";
import { useTransition } from "react";
import { useRail } from "@/components/nav/rail";
import { SelectContent } from "@/components/ui/select";
import { OPCION_FORZADA } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export type ContextoItem = {
  id: string;
  /** Línea principal (razón social, nombre del proyecto, organización…). */
  nombre: string;
  /** Línea secundaria en mono (RUC, plan, entorno…). */
  detalle?: string;
  /** Inicial del avatar; por defecto la primera letra del nombre. */
  inicial?: string;
};

function Avatar({ item, activo }: { item: ContextoItem; activo: boolean }) {
  return (
    <div
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-md text-etiqueta font-bold",
        activo ? "bg-primary text-primary-foreground shadow-xs" : "bg-secondary text-foreground/80",
      )}
    >
      {(item.inicial ?? item.nombre.slice(0, 1)).toUpperCase()}
    </div>
  );
}

/**
 * Selector de contexto del sidebar (empresa/organización activa): tarjeta como disparador y popup del mismo ancho.
 * `onCambio` puede ser async (p. ej. una server action que fija una cookie); mientras resuelve, el disparador se atenúa.
 * En el rail (`Shell rail="auto"` plegado a 64 px) el disparador se reduce al avatar del contexto activo (su nombre accesible sigue siendo `etiqueta`) y la lista se abre a la derecha con ancho propio.
 */
export function SelectorContexto({
  items,
  activoId,
  etiqueta = "Cambiar de contexto",
  onCambio,
}: {
  items: ContextoItem[];
  activoId?: string;
  etiqueta?: string;
  onCambio: (id: string) => void | Promise<void>;
}) {
  const [cambiando, startTransition] = useTransition();
  const { rail } = useRail();
  const activo = items.find((i) => i.id === activoId) ?? items[0];
  const mapa = Object.fromEntries(items.map((i) => [i.id, i.nombre]));

  function cambiar(id: string | null) {
    if (!id || id === activo?.id) return;
    startTransition(async () => {
      await onCambio(id);
    });
  }

  return (
    <SelectPrimitive.Root items={mapa} value={activo?.id ?? null} onValueChange={cambiar}>
      <SelectPrimitive.Trigger
        aria-label={etiqueta}
        disabled={cambiando}
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-lg border border-border/60 bg-muted/80 p-2 text-left transition-colors outline-none select-none rail:justify-center rail:border-transparent rail:bg-transparent rail:p-1",
          "hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring data-[popup-open]:bg-secondary disabled:pointer-events-none disabled:opacity-60",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {activo ? <Avatar item={activo} activo /> : null}
          <div className="min-w-0 overflow-hidden rail:hidden">
            <p className="truncate text-control leading-tight font-medium text-foreground">{activo?.nombre}</p>
            {activo?.detalle ? <p className="truncate font-mono text-etiqueta leading-tight text-muted-foreground">{activo.detalle}</p> : null}
          </div>
        </div>
        <CaretUpDownIcon weight="bold" className="size-4 shrink-0 text-muted-foreground/70 rail:hidden" />
      </SelectPrimitive.Trigger>

      <SelectContent side={rail ? "right" : undefined} align="start" alignItemWithTrigger={false} sideOffset={6} className={cn("min-w-0 p-1", rail ? "w-64" : "w-(--anchor-width)")}>
        <div className="px-2 pt-1.5 pb-1 text-etiqueta font-medium text-muted-foreground">{etiqueta}</div>
        {items.map((item) => (
          <SelectPrimitive.Item
            key={item.id}
            value={item.id}
            className={cn(OPCION_FORZADA, "relative flex w-full cursor-pointer data-disabled:cursor-not-allowed items-center gap-2.5 rounded-md py-1.5 pr-8 pl-2 outline-none select-none data-highlighted:bg-accent/70 data-highlighted:text-accent-foreground")}
          >
            <Avatar item={item} activo={item.id === activo?.id} />
            <div className="min-w-0 flex-1 overflow-hidden">
              <SelectPrimitive.ItemText className="block truncate text-control leading-tight font-medium">{item.nombre}</SelectPrimitive.ItemText>
              {item.detalle ? <span className="block truncate font-mono text-etiqueta leading-tight text-muted-foreground">{item.detalle}</span> : null}
            </div>
            <SelectPrimitive.ItemIndicator className="absolute right-2 flex size-4 items-center justify-center text-primary">
              <CheckIcon weight="bold" className="size-4" />
            </SelectPrimitive.ItemIndicator>
          </SelectPrimitive.Item>
        ))}
      </SelectContent>
    </SelectPrimitive.Root>
  );
}
