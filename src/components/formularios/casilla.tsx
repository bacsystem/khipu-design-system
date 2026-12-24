"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { CheckIcon, MinusIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { useAtributosCampo } from "@/components/formularios/campo-contexto";
import { cn } from "@/lib/utils";

/**
 * Checkbox con etiqueta y descripción opcional. `invalido` y `describidoPor` (el id del error; dentro de un `Campo` con el mismo `id` se enlazan solos) para una casilla obligatoria de un formulario (p. ej. aceptar
 * los términos); `name` y `required` para que un `<form>` nativo la envíe y la exija, con `value` como lo que envía (sin él, «on»).
 * `indeterminado` pinta un guion y se anuncia como «parcial» (`aria-checked="mixed"`), sin importar `checked`; lo decide quien la usa
 * (`GrupoCasillas` lo hace solo con «seleccionar todos»).
 */
export function Casilla({
  id,
  etiqueta,
  descripcion,
  checked,
  defaultChecked,
  onCheckedChange,
  indeterminado,
  disabled,
  invalido,
  describidoPor,
  name,
  value,
  required,
  className,
}: {
  id: string;
  etiqueta: ReactNode;
  descripcion?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (v: boolean) => void;
  indeterminado?: boolean;
  disabled?: boolean;
  invalido?: boolean;
  describidoPor?: string;
  name?: string;
  value?: string;
  required?: boolean;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  return (
    <label htmlFor={id} className={cn("flex cursor-pointer items-start gap-2.5 text-control", disabled && "cursor-not-allowed opacity-60", className)}>
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        indeterminate={indeterminado}
        disabled={disabled}
        name={name}
        value={value}
        required={required}
        aria-invalid={a["aria-invalid"]}
        aria-describedby={a["aria-describedby"]}
        className="mt-px flex size-[18px] shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-input bg-card aria-invalid:border-destructive transition-colors duration-(--duracion-rapida) ease-salida outline-none focus-visible:ring-3 focus-visible:ring-acento/55 data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary"
      >
        <CheckboxPrimitive.Indicator className="text-primary-foreground">
          {indeterminado ? <MinusIcon className="size-3" weight="bold" /> : <CheckIcon className="size-3" weight="bold" />}
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <span className="grid gap-0.5">
        <span className="font-medium text-foreground">{etiqueta}</span>
        {descripcion ? <span className="text-control text-texto-terciario">{descripcion}</span> : null}
      </span>
    </label>
  );
}

/** Interruptor (switch) con etiqueta a la izquierda; ideal para filas de configuración. */
export function Interruptor({
  id,
  etiqueta,
  descripcion,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  invalido,
  describidoPor,
  className,
}: {
  id: string;
  etiqueta: ReactNode;
  descripcion?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (v: boolean) => void;
  disabled?: boolean;
  /** Marca el campo con error y lo une a su mensaje; dentro de un `Campo` con el mismo `id` se enlazan solos. */
  invalido?: boolean;
  describidoPor?: string;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  return (
    <label htmlFor={id} className={cn("flex cursor-pointer items-center justify-between gap-4 text-control", disabled && "cursor-not-allowed opacity-60", className)}>
      <span className="grid min-w-0 gap-0.5">
        <span className="font-medium text-foreground">{etiqueta}</span>
        {descripcion ? <span className="text-control text-muted-foreground">{descripcion}</span> : null}
      </span>
      <SwitchPrimitive.Root
        id={id}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-invalid={a["aria-invalid"]}
        aria-describedby={a["aria-describedby"]}
        className="relative h-[22px] w-9 shrink-0 rounded-full bg-input p-[3px] transition-colors duration-(--duracion-media) ease-salida outline-none focus-visible:ring-3 focus-visible:ring-acento/55 data-checked:bg-primary aria-invalid:ring-2 aria-invalid:ring-destructive aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring"
      >
        <SwitchPrimitive.Thumb className="block size-4 rounded-full bg-white shadow-sm transition-transform duration-(--duracion-media) ease-salida data-checked:translate-x-3.5 dark:data-checked:bg-primary-foreground" />
      </SwitchPrimitive.Root>
    </label>
  );
}
