"use client";

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useAtributosCampo } from "@/components/formularios/campo-contexto";
import { CAMPO, OPCION_FORZADA, POPUP_LISTA } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/**
 * Búsqueda de texto libre con sugerencias (a diferencia de `Combobox`, no obliga a elegir un valor de la
 * lista: el usuario puede quedarse con lo que escribió). Útil para nombres de producto, glosas o cualquier
 * campo donde las sugerencias ayudan pero no son las únicas respuestas válidas.
 */
export function Autocomplete({
  id,
  items,
  valor,
  onCambio,
  placeholder = "Buscar…",
  vacio = "Sin sugerencias",
  disabled,
  invalido,
  describidoPor,
  className,
}: {
  id: string;
  items: string[];
  valor?: string;
  onCambio?: (v: string) => void;
  placeholder?: string;
  vacio?: string;
  disabled?: boolean;
  /** Marca el campo con error y lo une a su mensaje; dentro de un `Campo` con el mismo `id` se enlazan solos. */
  invalido?: boolean;
  describidoPor?: string;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  return (
    <AutocompletePrimitive.Root items={items} value={valor} onValueChange={(v) => onCambio?.(v)} disabled={disabled}>
      <div className="relative flex h-fit items-center">
        <AutocompletePrimitive.Input id={id} aria-invalid={a["aria-invalid"]} aria-describedby={a["aria-describedby"]} placeholder={placeholder} className={cn(CAMPO, "pr-9", className)} />
        <AutocompletePrimitive.Clear aria-label="Limpiar" className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground/70 hover:text-foreground">
          <XIcon weight="bold" className="size-4" />
        </AutocompletePrimitive.Clear>
        <MagnifyingGlassIcon weight="bold" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 size-4 text-muted-foreground/70" />
      </div>
      <AutocompletePrimitive.Portal>
        <AutocompletePrimitive.Positioner sideOffset={6} className="isolate z-50">
          <AutocompletePrimitive.Popup className={POPUP_LISTA}>
            <AutocompletePrimitive.Empty className="px-2 py-2 text-control text-muted-foreground empty:hidden">{vacio}</AutocompletePrimitive.Empty>
            <AutocompletePrimitive.List>
              {(item: string) => (
                <AutocompletePrimitive.Item
                  key={item}
                  value={item}
                  className={`${OPCION_FORZADA} relative flex w-full cursor-pointer data-disabled:cursor-not-allowed items-center rounded-md px-2 py-1.5 text-control font-medium outline-none select-none data-highlighted:bg-accent/70 data-highlighted:text-accent-foreground`}
                >
                  {item}
                </AutocompletePrimitive.Item>
              )}
            </AutocompletePrimitive.List>
          </AutocompletePrimitive.Popup>
        </AutocompletePrimitive.Positioner>
      </AutocompletePrimitive.Portal>
    </AutocompletePrimitive.Root>
  );
}
