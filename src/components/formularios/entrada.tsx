"use client";

import { CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";

type AriaInvalid = React.AriaAttributes["aria-invalid"];

/** `true`/`"true"` y `false`/`"false"` se leen como el booleano de `invalido`; `"grammar"` y `"spelling"` no son un sí o un no. */
function invalidoNativo(v: AriaInvalid): boolean | undefined {
  return v === undefined || v === "grammar" || v === "spelling" ? undefined : v === true || v === "true";
}

/** Los valores nativos que no son booleanos se pasan tal cual al DOM, con o sin `Campo`. */
function ariaInvalidNativo(v: AriaInvalid): "grammar" | "spelling" | undefined {
  return v === "grammar" || v === "spelling" ? v : undefined;
}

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
  const a = useAtributosCampo({ id: props.id, invalido: invalido ?? invalidoNativo(ariaInvalid), describidoPor: unirIds(describidoPor, ariaDescribedby) });
  return (
    <input
      aria-invalid={ariaInvalidNativo(ariaInvalid) ?? a["aria-invalid"]}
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
  const a = useAtributosCampo({ id: props.id, invalido: invalido ?? invalidoNativo(ariaInvalid), describidoPor: unirIds(describidoPor, ariaDescribedby) });
  return (
    <textarea
      aria-invalid={ariaInvalidNativo(ariaInvalid) ?? a["aria-invalid"]}
      aria-describedby={a["aria-describedby"]}
      className={cn(CAMPO, "h-auto min-h-20 resize-y py-2 leading-relaxed", a.invalido && "border-destructive focus:border-destructive focus:ring-destructive/20", className)}
      {...props}
    />
  );
}
