"use client";

import { Fieldset } from "@base-ui/react/fieldset";
import { useId, type ReactNode } from "react";
import { AYUDA_CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/**
 * Sección de un formulario largo: `fieldset` nombrado por su `leyenda`, con los campos en rejilla (1 columna en móvil, `columnas` en desktop).
 * Dentro de `Formulario` ocupa todo el ancho: `<Formulario><GrupoCampos leyenda="Datos del cliente"><Campo … /></GrupoCampos></Formulario>`.
 * No tiene `disabled`: las casillas e interruptores del kit no heredan el de un `fieldset`; deshabilita cada control.
 */
export function GrupoCampos({
  leyenda,
  descripcion,
  columnas = 2,
  id,
  children,
  className,
}: {
  leyenda: ReactNode;
  descripcion?: ReactNode;
  columnas?: 1 | 2 | 3;
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  const generado = useId();
  const idLeyenda = `${generado}-leyenda`;
  const idDescripcion = descripcion ? `${generado}-descripcion` : undefined;
  return (
    <Fieldset.Root id={id} aria-labelledby={idLeyenda} aria-describedby={idDescripcion} className={cn("col-span-full grid min-w-0 gap-3", className)}>
      <div className="grid gap-0.5 border-b border-border/60 pb-2">
        <Fieldset.Legend id={idLeyenda} className="text-titulo font-semibold text-foreground">
          {leyenda}
        </Fieldset.Legend>
        {descripcion ? (
          <p id={idDescripcion} className={AYUDA_CAMPO}>
            {descripcion}
          </p>
        ) : null}
      </div>
      <div className={cn("grid grid-cols-1 gap-4", columnas === 2 && "md:grid-cols-2", columnas === 3 && "md:grid-cols-3")}>{children}</div>
    </Fieldset.Root>
  );
}
