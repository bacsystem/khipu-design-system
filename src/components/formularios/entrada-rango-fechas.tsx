"use client";

import { useId } from "react";
import { useAtributosCampo, useCampo } from "@/components/formularios/campo-contexto";
import { EntradaFecha } from "@/components/formularios/entrada-fecha";
import { isoHoy, sumarDias } from "@/lib/formato";
import { FOCO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export type RangoFechas = { desde?: string; hasta?: string };

const PRESETS: { etiqueta: string; rango: () => RangoFechas }[] = [
  { etiqueta: "Hoy", rango: () => ({ desde: isoHoy(), hasta: isoHoy() }) },
  { etiqueta: "7 días", rango: () => ({ desde: sumarDias(isoHoy(), -6), hasta: isoHoy() }) },
  { etiqueta: "30 días", rango: () => ({ desde: sumarDias(isoHoy(), -29), hasta: isoHoy() }) },
  { etiqueta: "Este mes", rango: () => ({ desde: `${isoHoy().slice(0, 8)}01`, hasta: isoHoy() }) },
];

/**
 * Rango de fechas para filtros de listados: dos `EntradaFecha` (desde/hasta, cada una acota a la otra con
 * `min`/`max`) más atajos comunes (Hoy, 7/30 días, este mes). `onCambio` recibe el rango completo en cada cambio.
 * `id` es opcional: sin él se genera uno propio con `useId()`, así que dos instancias en la misma página nunca
 * chocan (antes los dos `EntradaFecha` internos usaban ids fijos — "rango-desde"/"rango-hasta" — que se
 * duplicaban en el DOM apenas se renderizaba un segundo `EntradaRangoFechas`).
 */
export function EntradaRangoFechas({
  id,
  valor,
  onCambio,
  disabled,
  invalido,
  describidoPor,
  etiquetaDesde = "Fecha de inicio",
  etiquetaHasta = "Fecha de fin",
  className,
}: {
  id?: string;
  valor: RangoFechas;
  onCambio: (v: RangoFechas) => void;
  disabled?: boolean;
  /** Error del rango: marca las dos fechas. Dentro de un `Campo` con el mismo `id` se enlaza solo, y su etiqueta nombra el grupo. */
  invalido?: boolean;
  describidoPor?: string;
  /** Nombres accesibles de cada fecha, para traducirlos. */
  etiquetaDesde?: string;
  etiquetaHasta?: string;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const campo = useCampo();
  // La etiqueta de `Campo` no puede apuntar a este control: lo nombra por `aria-labelledby`.
  const idEtiqueta = campo !== null && id === campo.id ? `${id}-etiqueta` : undefined;
  const autoId = useId();
  const baseId = id ?? autoId;
  return (
    <div id={idEtiqueta ? id : undefined} role={idEtiqueta ? "group" : undefined} aria-labelledby={idEtiqueta} className={cn("grid gap-2", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <EntradaFecha id={`${baseId}-desde`} etiqueta={etiquetaDesde} valor={valor.desde} max={valor.hasta} disabled={disabled} invalido={a.invalido} describidoPor={a["aria-describedby"]} onCambio={(iso) => onCambio({ ...valor, desde: iso })} className="w-40" />
        <span className="text-control text-muted-foreground">–</span>
        <EntradaFecha id={`${baseId}-hasta`} etiqueta={etiquetaHasta} valor={valor.hasta} min={valor.desde} disabled={disabled} invalido={a.invalido} describidoPor={a["aria-describedby"]} onCambio={(iso) => onCambio({ ...valor, hasta: iso })} className="w-40" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p.etiqueta}
            type="button"
            disabled={disabled}
            onClick={() => onCambio(p.rango())}
            className={cn("rounded-md border border-border/60 bg-secondary/80 px-2 py-1 text-etiqueta font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-60", FOCO)}
          >
            {p.etiqueta}
          </button>
        ))}
      </div>
    </div>
  );
}
