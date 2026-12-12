"use client";

import { CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";

/**
 * Input con la receta `CAMPO`; `invalido` pinta el borde rojo. `mono` para códigos, series, RUC.
 * Dentro de un `Campo` con el mismo `id` se marca solo (`aria-invalid`, `aria-describedby`); lo que se pase por props manda
 * (`invalido`, `describidoPor` o `aria-describedby`, que se suman a los del campo).
 */
export function Entrada({
  className,
  invalido,
  describidoPor,
  mono,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
  ...props
}: React.ComponentProps<"input"> & { invalido?: boolean; describidoPor?: string; mono?: boolean }) {
  const a = useAtributosCampo({ id: props.id, invalido: invalido ?? (ariaInvalid === undefined ? undefined : ariaInvalid === true || ariaInvalid === "true"), describidoPor: unirIds(describidoPor, ariaDescribedby) });
  return (
    <input
      aria-invalid={a["aria-invalid"]}
      aria-describedby={a["aria-describedby"]}
      className={cn(CAMPO, mono && "font-mono", a.invalido && "border-destructive focus:border-destructive focus:ring-destructive/20", className)}
      {...props}
    />
  );
}

/** Textarea con la misma receta (altura mínima de 3 líneas, redimensionable en vertical) y el mismo enlace con `Campo` que `Entrada`. */
export function AreaTexto({
  className,
  invalido,
  describidoPor,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
  ...props
}: React.ComponentProps<"textarea"> & { invalido?: boolean; describidoPor?: string }) {
  const a = useAtributosCampo({ id: props.id, invalido: invalido ?? (ariaInvalid === undefined ? undefined : ariaInvalid === true || ariaInvalid === "true"), describidoPor: unirIds(describidoPor, ariaDescribedby) });
  return (
    <textarea
      aria-invalid={a["aria-invalid"]}
      aria-describedby={a["aria-describedby"]}
      className={cn(CAMPO, "h-auto min-h-20 resize-y py-2 leading-relaxed", a.invalido && "border-destructive focus:border-destructive focus:ring-destructive/20", className)}
      {...props}
    />
  );
}
