"use client";

import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { useAtributosCampo } from "@/components/formularios/campo-contexto";
import { ChipQuitable } from "@/components/formularios/chip-quitable";
import { CAMPO, OPCION_FORZADA, POPUP_LISTA } from "@/lib/estilos";
import { aceptaCambioMultiple, opcionesElegidas, repartirChips, retrocederEnBuscador } from "@/lib/seleccion-multiple";
import { cn } from "@/lib/utils";

export type ItemCombobox = { value: string; label: string; detalle?: string };

type PropsComunes = {
  id: string;
  items: ItemCombobox[];
  placeholder?: string;
  vacio?: string;
  disabled?: boolean;
  /** Marca el campo con error (`aria-invalid`, borde rojo de `CAMPO`) y lo une a su mensaje (`aria-describedby`). Dentro de un `Campo` con el mismo `id` se enlazan solos. */
  invalido?: boolean;
  describidoPor?: string;
  /** Nombre accesible del botón que abre la lista. */
  etiquetaAbrir?: string;
  /** Con `multiple` va en la caja del campo (chips y buscador); sin él, en el `<input>`. */
  className?: string;
};

type PropsSimple = PropsComunes & {
  multiple?: false;
  valor?: string | null;
  onCambio?: (v: string | null) => void;
};

type PropsMultiple = PropsComunes & {
  /** Permite elegir varios: los elegidos se ven como chips quitables dentro del campo. */
  multiple: true;
  valor: readonly string[];
  onCambio?: (v: string[]) => void;
  /** Cuántos chips se pintan antes de «+N» (por defecto 2). El campo mide siempre una línea. */
  maxChipsVisibles?: number;
  /** Texto de los que no caben (por defecto «+3»). */
  textoMas?: (cantidad: number) => string;
  /** Lo que un lector de pantalla oye en lugar de «+3» (por defecto «3 más seleccionados», «1 más seleccionado»). */
  etiquetaMas?: (cantidad: number) => string;
  /** Nombre accesible del botón que quita un chip (por defecto «Quitar Lima»). */
  etiquetaQuitar?: (label: string) => string;
  /** Nombre accesible del grupo de chips. */
  etiquetaSeleccion?: string;
};

// La caja hace de campo: lo que `CAMPO` pone con `focus:` y `aria-invalid:` se activa por lo que lleva dentro.
const CAJA_MULTIPLE =
  "relative flex items-center pr-9 pl-1 forced-colors:has-[input:focus]:outline-2 forced-colors:has-[input:focus]:outline-solid focus-within:border-acento-texto focus-within:ring-3 focus-within:ring-acento/55 dark:focus-within:border-acento dark:focus-within:ring-acento/25 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/15 has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-60 dark:focus-within:has-aria-invalid:border-destructive dark:focus-within:has-aria-invalid:ring-destructive/15 has-[[aria-invalid=true]:focus-visible]:outline-2 has-[[aria-invalid=true]:focus-visible]:outline-solid has-[[aria-invalid=true]:focus-visible]:outline-offset-2 has-[[aria-invalid=true]:focus-visible]:outline-ring";

const BOTON_ABRIR = "absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground/70 hover:text-foreground";

/**
 * Selector con búsqueda (clientes, productos, catálogos largos). Filtra por etiqueta mientras se escribe.
 * Con `multiple`, `valor` es `string[]`: los elegidos se ven como chips (los primeros `maxChipsVisibles` y luego «+N»), la lista sigue abierta al
 * elegir sin filtrar y Retroceso con el buscador vacío quita el último.
 * Escape cierra la lista y, ya cerrada, no vacía la selección.
 */
export function Combobox(props: PropsMultiple): ReactElement;
export function Combobox(props: PropsSimple): ReactElement;
export function Combobox(props: PropsSimple | PropsMultiple) {
  const { id, items, placeholder = "Buscar…", vacio = "Sin resultados", disabled, invalido, describidoPor, etiquetaAbrir = "Abrir opciones", className } = props;
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const entrada = { id, "aria-invalid": a["aria-invalid"], "aria-describedby": a["aria-describedby"] };
  const comunes = { items, disabled, itemToStringLabel: (i: ItemCombobox) => i.label };

  const abrir = (
    <ComboboxPrimitive.Trigger aria-label={etiquetaAbrir} className={BOTON_ABRIR}>
      <CaretDownIcon weight="bold" className="size-4" />
    </ComboboxPrimitive.Trigger>
  );
  const lista = (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner sideOffset={6} className="isolate z-50">
        <ComboboxPrimitive.Popup className={POPUP_LISTA}>
          <ComboboxPrimitive.Empty className="px-2 py-2 text-control text-muted-foreground empty:hidden">{vacio}</ComboboxPrimitive.Empty>
          <ComboboxPrimitive.List>
            {(item: ItemCombobox) => (
              <ComboboxPrimitive.Item
                key={item.value}
                value={item}
                className={`${OPCION_FORZADA} relative flex w-full cursor-pointer data-disabled:cursor-not-allowed items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-control font-medium outline-none select-none data-highlighted:bg-accent/70 data-highlighted:text-accent-foreground`}
              >
                <span className="grid min-w-0 flex-1">
                  <span className="truncate">{item.label}</span>
                  {item.detalle ? <span className="truncate font-mono text-etiqueta font-normal text-muted-foreground">{item.detalle}</span> : null}
                </span>
                <ComboboxPrimitive.ItemIndicator className="absolute right-2 text-primary">
                  <CheckIcon weight="bold" className="size-4" />
                </ComboboxPrimitive.ItemIndicator>
              </ComboboxPrimitive.Item>
            )}
          </ComboboxPrimitive.List>
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );

  if (props.multiple) {
    const {
      valor,
      onCambio,
      maxChipsVisibles = 2,
      textoMas = (n: number) => `+${n}`,
      etiquetaMas = (n: number) => `${n} más ${n === 1 ? "seleccionado" : "seleccionados"}`,
      etiquetaQuitar = (label: string) => `Quitar ${label}`,
      etiquetaSeleccion = "Seleccionados",
    } = props;
    const elegidos: ItemCombobox[] = opcionesElegidas(items, valor);
    const { visibles, ocultos } = repartirChips(elegidos, maxChipsVisibles);
    return (
      <ComboboxPrimitive.Root
        {...comunes}
        multiple
        value={elegidos}
        onValueChange={(v: ItemCombobox[], detalles) => {
          if (aceptaCambioMultiple(detalles)) onCambio?.(v.map((i) => i.value));
        }}
        isItemEqualToValue={(item: ItemCombobox, elegido: ItemCombobox) => item.value === elegido.value}
      >
        <ComboboxPrimitive.InputGroup className={cn(CAMPO, CAJA_MULTIPLE, className)}>
          <ComboboxPrimitive.Chips aria-label={elegidos.length ? etiquetaSeleccion : undefined} className="flex min-w-0 flex-1 items-center gap-1">
            {visibles.map((item) => (
              <ComboboxPrimitive.Chip
                key={item.value}
                render={
                  <ChipQuitable
                    title={item.label}
                    etiquetaQuitar={etiquetaQuitar(item.label)}
                    renderQuitar={(boton) => <ComboboxPrimitive.ChipRemove render={boton} />}
                    className="max-w-[38%]"
                  >
                    {item.label}
                  </ChipQuitable>
                }
              />
            ))}
            {ocultos.length ? (
              <span className="shrink-0 px-1 text-etiqueta font-medium text-muted-foreground tabular-nums" title={ocultos.map((i) => i.label).join(", ")}>
                <span aria-hidden>{textoMas(ocultos.length)}</span>
                <span className="sr-only">{etiquetaMas(ocultos.length)}</span>
              </span>
            ) : null}
            <ComboboxPrimitive.Input
              {...entrada}
              placeholder={elegidos.length ? undefined : placeholder}
              onKeyDown={(e) => retrocederEnBuscador(e, elegidos.map((i) => i.value), ocultos.length, onCambio)}
              className="h-full w-0 min-w-10 flex-1 cursor-text bg-transparent pl-2 outline-none placeholder:text-texto-terciario disabled:cursor-not-allowed"
            />
          </ComboboxPrimitive.Chips>
          {abrir}
        </ComboboxPrimitive.InputGroup>
        {lista}
      </ComboboxPrimitive.Root>
    );
  }

  const { valor, onCambio } = props;
  return (
    <ComboboxPrimitive.Root {...comunes} value={items.find((i) => i.value === valor) ?? null} onValueChange={(v: ItemCombobox | null) => onCambio?.(v?.value ?? null)}>
      <div className="relative h-fit">
        <ComboboxPrimitive.Input {...entrada} placeholder={placeholder} className={cn(CAMPO, "pr-9", className)} />
        {abrir}
      </div>
      {lista}
    </ComboboxPrimitive.Root>
  );
}
