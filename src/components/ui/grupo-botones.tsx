"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type OpcionSegmentada<T extends string> = { valor: T; etiqueta: ReactNode; icon?: ReactNode; disabled?: boolean };

// Los dos miden h-control por fuera (altura única de control); `sm` solo es más compacto de texto y padding.
const TAMANOS = {
  sm: { grupo: "h-control p-0.5", boton: "h-7 px-2 text-etiqueta" },
  default: { grupo: "h-control p-0.5", boton: "h-7 px-3 text-control" },
} as const;

type PropsComunes<T extends string> = {
  opciones: OpcionSegmentada<T>[];
  /** Nombre accesible del grupo (base-ui ya le da `role="group"`, pero sin etiqueta un lector de pantalla no sabe qué controla). Pásala
   * salvo que un `<label>` visible ya describa el control (p. ej. dentro de `Campo`). */
  etiqueta?: string;
  tamano?: keyof typeof TAMANOS;
  className?: string;
};

type PropsSimple<T extends string> = PropsComunes<T> & {
  multiple?: false;
  valor?: T;
  defaultValor?: T;
  onCambio?: (v: T) => void;
};

type PropsMultiple<T extends string> = PropsComunes<T> & {
  /** Varias opciones activas a la vez (filtros combinables). Se puede dejar sin ninguna. */
  multiple: true;
  valor?: readonly T[];
  defaultValor?: readonly T[];
  /** Los valores activos en el orden de `opciones`, no en el del clic. */
  onCambio?: (v: T[]) => void;
};

// base-ui habla en listas en los dos modos.
const lista = <T extends string>(v: T | readonly T[] | undefined): T[] | undefined => (v == null ? undefined : typeof v === "string" ? [v] : [...new Set(v)]);

/**
 * Los `valores` en el orden de `opciones`, sin repetidos y sin los que no están en `opciones`.
 *
 * @internal Lo usa `GrupoBotones`, y se exporta para probarla. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `GrupoBotones`.
 */
export function valoresSegunOpciones<T extends string>(opciones: readonly OpcionSegmentada<T>[], valores: readonly string[]): T[] {
  return [...new Set(opciones.map((o) => o.valor))].filter((v) => valores.includes(v));
}

/**
 * Control segmentado (sobre `base-ui/toggle-group`, con navegación de flechas entre opciones): la versión genérica y con teclado del patrón
 * que ya se armaba a mano en `SelectorPorPagina`, `ThemeToggle` y `Tabs estilo="segmentado"` — para cualquier enum corto (vista, unidad, modo).
 *
 * - Sin `multiple`, **una sola opción activa**. Úsalo controlado (`valor` + `onCambio`): al ser el value del grupo, evita que se pueda
 *   "apagar" la única opción activa haciendo clic dos veces (que es el comportamiento por defecto de un toggle suelto).
 * - Con `multiple`, `valor` y `onCambio` hablan en listas, se puede dejar sin ninguna y `onCambio` entrega los valores en el orden de
 *   `opciones`, sin los que ya no estén en ellas. `multiple` va escrito tal cual: un `boolean` variable no tipa.
 * - Una opción deshabilitada que ya estaba activa sigue activa y no se puede cambiar.
 */
export function GrupoBotones<T extends string>(props: PropsMultiple<T>): ReactElement;
export function GrupoBotones<T extends string>(props: PropsSimple<T>): ReactElement;
export function GrupoBotones<T extends string>(props: PropsSimple<T> | PropsMultiple<T>) {
  const { opciones, etiqueta, tamano = "default", className } = props;
  const t = TAMANOS[tamano];
  return (
    <ToggleGroupPrimitive
      aria-label={etiqueta}
      multiple={props.multiple}
      value={lista(props.valor)}
      defaultValue={lista(props.defaultValor)}
      onValueChange={(v) => {
        if (props.multiple) props.onCambio?.(valoresSegunOpciones(opciones, v));
        else if (v[0] != null) props.onCambio?.(v[0] as T);
      }}
      className={cn("inline-flex w-fit items-center gap-1 rounded-lg border border-border/60 bg-secondary/80", t.grupo, className)}
    >
      {/* En oscuro el activo usa `input`, como `SEGMENTO`: `card` es más oscuro que el fondo del grupo y se vería hundido. */}
      {opciones.map((o) => (
        <Toggle
          key={o.valor}
          value={o.valor}
          disabled={o.disabled}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring hover:text-foreground data-pressed:bg-card data-pressed:text-foreground data-pressed:shadow-xs dark:data-pressed:bg-input disabled:pointer-events-none disabled:opacity-50",
            t.boton,
          )}
        >
          {o.icon}
          {o.etiqueta}
        </Toggle>
      ))}
    </ToggleGroupPrimitive>
  );
}
