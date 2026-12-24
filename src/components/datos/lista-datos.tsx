import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DatoLista = { etiqueta: ReactNode; valor: ReactNode; mono?: boolean };

// El `dl` es el contenedor que consultan sus filas: etiqueta y valor van en línea desde 24rem (con dos columnas, desde 42rem). No puede
// consultarse a sí mismo, así que las dos columnas salen de la rejilla: caben si cada una tiene 16rem, y nunca son tres.
const FILA = {
  1: "@sm/lista:grid-cols-[minmax(120px,40%)_minmax(0,1fr)] @sm/lista:items-baseline @sm/lista:gap-x-4 @sm/lista:border-0 @sm/lista:pb-0",
  2: "@2xl/lista:grid-cols-[minmax(120px,40%)_minmax(0,1fr)] @2xl/lista:items-baseline @2xl/lista:gap-x-4 @2xl/lista:border-0 @2xl/lista:pb-0",
} as const;

/**
 * Lista clave/valor (ficha de un registro): etiqueta a la izquierda, valor a la derecha; `columnas=2` para fichas anchas.
 *
 * Se reparte según **su propio ancho**, no el de la ventana: apilada en un contenedor estrecho (un panel, una pestaña) y en línea cuando
 * hay sitio. Los valores largos sin espacios se parten.
 *
 * Dentro de un padre que se ajusta al contenido (`w-fit`, `items-start` o `justify-items-start`, un hijo de fila flex sin `flex-1`, una celda
 * de tabla, una pista de grid `auto`, un popover `absolute`) mide 16rem y va apilada. Para otro ancho: en `items-start` o `justify-items-start`
 * basta `w-full` en la lista; en una fila flex, `w-full` o `flex-1`; siempre que la lista sea hijo directo (con un envoltorio en medio se queda
 * en 16rem). En `w-fit`, una celda, una pista `auto` o un popover no basta: dale ancho al padre o uno fijo a la lista.
 */
export function ListaDatos({ datos, columnas = 1, className }: { datos: DatoLista[]; columnas?: 1 | 2; className?: string }) {
  return (
    <dl
      className={cn(
        // Un contenedor de consultas no se mide por su contenido: sin `contain-intrinsic-inline-size` quedaría en 0 donde nadie le da ancho.
        // Ese ancho es también su `min-content` (un ancestro flex o grid no encoge por debajo): tiene que caber en un móvil.
        "@container/lista grid max-w-full min-w-0 gap-x-8 gap-y-3 [contain-intrinsic-inline-size:16rem]",
        columnas === 2 && "grid-cols-[repeat(auto-fill,minmax(min(100%,max(16rem,calc(50%-1rem))),1fr))]",
        className,
      )}
    >
      {datos.map((d, i) => (
        <div key={i} className={cn("grid min-w-0 gap-0.5 border-b border-border/60 pb-2 last:border-0", FILA[columnas])}>
          <dt className="min-w-0 text-etiqueta font-medium wrap-anywhere text-muted-foreground">{d.etiqueta}</dt>
          <dd className={cn("min-w-0 text-control wrap-anywhere text-foreground", d.mono && "font-mono tabular-nums")}>{d.valor}</dd>
        </div>
      ))}
    </dl>
  );
}
