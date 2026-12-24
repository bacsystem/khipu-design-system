"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Calendario, type TextosCalendario } from "@/components/formularios/calendario";
import { useAtributosCampo, useCampo } from "@/components/formularios/campo-contexto";
import { EntradaFechaBase } from "@/components/formularios/entrada-fecha";
import { dentroDeRango, elegirExtremo, hoyIso, sumarDias, type RangoFechas } from "@/lib/calendario";
import { esLocaleFecha, type LocaleFecha } from "@/lib/formato";
import { FOCO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export type { RangoFechas };

export type TextosAtajosRango = {
  hoy: string;
  semana: string;
  treintaDias: string;
  esteMes: string;
  /** El porqué de un atajo deshabilitado por `min`/`max`: va en su `title`. */
  fueraDeRango: string;
};

const TEXTOS: Record<LocaleFecha, { desde: string; hasta: string; atajos: TextosAtajosRango }> = {
  es: { desde: "Fecha de inicio", hasta: "Fecha de fin", atajos: { hoy: "Hoy", semana: "7 días", treintaDias: "30 días", esteMes: "Este mes", fueraDeRango: "fuera de las fechas permitidas" } },
  en: { desde: "Start date", hasta: "End date", atajos: { hoy: "Today", semana: "7 days", treintaDias: "30 days", esteMes: "This month", fueraDeRango: "outside the allowed dates" } },
};

const ATAJOS: { id: Exclude<keyof TextosAtajosRango, "fueraDeRango">; desde: (hoy: string) => string }[] = [
  { id: "hoy", desde: (hoy) => hoy },
  { id: "semana", desde: (hoy) => sumarDias(hoy, -6) },
  { id: "treintaDias", desde: (hoy) => sumarDias(hoy, -29) },
  { id: "esteMes", desde: (hoy) => `${hoy.slice(0, 8)}01` },
];

// El día de hoy depende de la zona horaria de quien mira: en el servidor es `null`, para que la hidratación coincida.
const sinSuscripcion = () => () => {};
const sinDia = () => null;

/** El calendario de rango que abre una de las dos fechas; recuerda, mientras está abierto, qué extremo se está eligiendo. */
function CalendarioExtremo({
  extremoInicial,
  valor,
  onCambio,
  cerrar,
  ...resto
}: {
  extremoInicial: "desde" | "hasta";
  valor: RangoFechas;
  onCambio: (v: RangoFechas) => void;
  cerrar: () => void;
  min?: string;
  max?: string;
  locale: LocaleFecha;
  textos?: Partial<TextosCalendario>;
}) {
  const [extremo, setExtremo] = useState(extremoInicial);
  return (
    <Calendario
      {...resto}
      modo="rango"
      meses={2}
      valor={valor}
      focoInicial={valor[extremoInicial]}
      onElegir={(r) => {
        // El día pulsado: `elegirEnRango` lo devuelve como `hasta` si cerró un tramo y como `desde` si empezó otro.
        const dia = r.hasta ?? r.desde;
        if (!dia) return;
        const { rango, cerrar: listo } = elegirExtremo(valor, dia, extremo);
        onCambio({ ...valor, ...rango });
        if (listo) cerrar();
        else setExtremo("hasta");
      }}
    />
  );
}

/**
 * Rango de fechas para filtros de listados: dos fechas (desde/hasta) que abren un mismo calendario de rango, con el tramo pintado
 * (dos meses desde `md`), más atajos comunes (Hoy, 7/30 días, este mes). `onCambio` recibe el rango completo en cada cambio.
 *
 * - Desde «inicio», el primer clic cambia `desde` (si queda después de `hasta`, la vacía) y el calendario espera el fin.
 *   Escape o un clic fuera lo cierran sin tocar `hasta`.
 * - Desde «fin», un día igual o posterior a `desde` fija `hasta` y cierra; uno anterior pasa a ser `desde`.
 *
 * `id` es opcional: sin él se genera uno propio con `useId()`, así que dos instancias en la misma página nunca chocan.
 */
export function EntradaRangoFechas({
  id,
  valor,
  onCambio,
  min,
  max,
  locale = "es",
  disabled,
  invalido,
  describidoPor,
  etiquetaDesde,
  etiquetaHasta,
  textosAtajos,
  textosCalendario,
  className,
}: {
  id?: string;
  valor: RangoFechas;
  onCambio: (v: RangoFechas) => void;
  /** Límites ISO de las dos fechas; un atajo que se salga queda deshabilitado. */
  min?: string;
  max?: string;
  /** Idioma de las fechas, del calendario y de los textos por defecto (`es` por defecto). */
  locale?: LocaleFecha;
  disabled?: boolean;
  /** Error del rango: marca las dos fechas. Dentro de un `Campo` con el mismo `id` se enlaza solo, y su etiqueta nombra el grupo. */
  invalido?: boolean;
  describidoPor?: string;
  /** Nombres accesibles de cada fecha; por defecto, según `locale`. */
  etiquetaDesde?: string;
  etiquetaHasta?: string;
  textosAtajos?: Partial<TextosAtajosRango>;
  textosCalendario?: Partial<TextosCalendario>;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const campo = useCampo();
  // La etiqueta de `Campo` no puede apuntar a este control: lo nombra por `aria-labelledby`.
  const idEtiqueta = campo !== null && id === campo.id ? `${id}-etiqueta` : undefined;
  const autoId = useId();
  const baseId = id ?? autoId;
  const idioma = esLocaleFecha(locale) ? locale : "es";
  const textos = TEXTOS[idioma];
  const atajos = { ...textos.atajos, ...textosAtajos };
  const hoy = useSyncExternalStore<string | null>(sinSuscripcion, hoyIso, sinDia);
  const cabe = (desde: string, hasta: string) => dentroDeRango(desde, min, max) && dentroDeRango(hasta, min, max);

  const fecha = (extremo: "desde" | "hasta", etiqueta: string) => (
    <EntradaFechaBase
      id={`${baseId}-${extremo}`}
      etiqueta={etiqueta}
      valor={valor[extremo]}
      locale={idioma}
      disabled={disabled}
      invalido={a.invalido}
      describidoPor={a["aria-describedby"]}
      // Entra entera la fecha más larga con el texto de 16 px de móvil (`CAMPO`); desde `md` el texto es menor.
      className="w-48 max-w-full md:w-44"
      contenido={(cerrar) => <CalendarioExtremo extremoInicial={extremo} valor={valor} onCambio={onCambio} cerrar={cerrar} min={min} max={max} locale={idioma} textos={textosCalendario} />}
    />
  );

  return (
    <div id={idEtiqueta ? id : undefined} role={idEtiqueta ? "group" : undefined} aria-labelledby={idEtiqueta} className={cn("grid gap-2", className)}>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {fecha("desde", etiquetaDesde ?? textos.desde)}
        <span className="text-control text-muted-foreground">–</span>
        {fecha("hasta", etiquetaHasta ?? textos.hasta)}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ATAJOS.map((p) => {
          const fuera = hoy !== null && !cabe(p.desde(hoy), hoy);
          return (
            <button
              key={p.id}
              type="button"
              disabled={disabled || fuera}
              title={fuera ? `${atajos[p.id]}: ${atajos.fueraDeRango}` : undefined}
              onClick={() => {
                // El día se vuelve a leer: puede haber cambiado desde el último render.
                const hasta = hoyIso();
                if (cabe(p.desde(hasta), hasta)) onCambio({ desde: p.desde(hasta), hasta });
              }}
              // Deshabilitado sigue recibiendo el puntero: su `title` tiene que poder verse.
              className={cn("rounded-md border border-border/60 bg-secondary/80 px-2 py-1 text-etiqueta font-medium text-muted-foreground transition-colors not-disabled:hover:bg-secondary not-disabled:hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60", FOCO)}
            >
              {atajos[p.id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
