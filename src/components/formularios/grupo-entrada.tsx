"use client";

import { useId, type ReactNode } from "react";
import { unirIds } from "@/components/formularios/campo-contexto";
import { ProveedorGrupoEntrada } from "@/components/formularios/grupo-entrada-contexto";
import { GRUPO_CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const hay = (n: ReactNode) => n !== undefined && n !== null && typeof n !== "boolean" && n !== "";
/** Solo el texto y los números se leen como descripción del control; un elemento (un icono) es decoración. */
const esTexto = (n: ReactNode) => hay(n) && (typeof n === "string" || typeof n === "number");

const ADORNO = "pointer-events-none flex shrink-0 items-center text-muted-foreground";
// El slot compacta por CSS a su hijo directo: un selector no atraviesa portales, el contexto sí (H1 de #187).
// El botón de acción lleva el foco hacia dentro (`FOCO_INTERIOR`): con la separación de `FOCO`, el contorno se montaría sobre el borde de la caja (#260).
const ACCION =
  "flex shrink-0 items-center [&_[data-slot=button]]:focus-visible:-outline-offset-2 *:data-[slot=select-trigger]:h-7 *:data-[slot=select-trigger]:w-auto *:data-[slot=select-trigger]:not-focus-visible:not-aria-invalid:border-transparent *:data-[slot=select-trigger]:bg-transparent";

/**
 * Una `Entrada` con texto, icono, botón o `SelectCampo` dentro de la misma caja, de una sola altura (`h-control`) y con un solo
 * anillo de foco. Orden: `accionInicio`, `prefijo`, control, `sufijo`, `accionFin`.
 * `<Campo id="web" etiqueta="Sitio web"><GrupoEntrada prefijo="https://"><Entrada id="web" /></GrupoEntrada></Campo>`
 *
 * - `prefijo`/`sufijo` de texto o número describen al control (`aria-describedby`); un elemento queda oculto al lector de pantalla.
 * - Acciones: un `Button` `size="xs"`/`"icon-xs"` o un `SelectCampo` (con su propio `id` y `etiqueta`). No se les cambian props.
 *   El `SelectCampo` va como **hijo directo** de `accionInicio`/`accionFin`: envuelto (un `Tooltip`, un `div`) no se compacta.
 * - Sin `disabled` propio: deshabilita cada control; con la `Entrada` deshabilitada se atenúa todo el grupo.
 * - Solo `Entrada` como control principal: otro dibujaría su propio borde.
 */
export function GrupoEntrada({
  children,
  prefijo,
  sufijo,
  accionInicio,
  accionFin,
  className,
}: {
  children: ReactNode;
  /** Texto o icono al inicio, no interactivo. */
  prefijo?: ReactNode;
  /** Texto o icono al final, no interactivo. */
  sufijo?: ReactNode;
  accionInicio?: ReactNode;
  accionFin?: ReactNode;
  /** Va a la raíz (ancho, margen). Nunca una altura. */
  className?: string;
}) {
  const base = useId();
  const idPrefijo = esTexto(prefijo) ? `${base}-prefijo` : undefined;
  const idSufijo = esTexto(sufijo) ? `${base}-sufijo` : undefined;
  const adorno = (contenido: ReactNode, id: string | undefined, borde: string) =>
    hay(contenido) ? (
      <span id={id} aria-hidden={id ? undefined : true} className={cn(ADORNO, borde)}>
        {contenido}
      </span>
    ) : null;
  const accion = (contenido: ReactNode, borde: string) =>
    hay(contenido) ? (
      <div className={cn(ACCION, borde)}>{contenido}</div>
    ) : null;
  return (
    <div className={cn(GRUPO_CAMPO, className)}>
      {accion(accionInicio, "ps-1")}
      {adorno(prefijo, idPrefijo, "ps-3")}
      <ProveedorGrupoEntrada parte="control" describidoPor={unirIds(idPrefijo, idSufijo)}>
        {children}
      </ProveedorGrupoEntrada>
      {adorno(sufijo, idSufijo, "pe-3")}
      {accion(accionFin, "pe-1")}
    </div>
  );
}
