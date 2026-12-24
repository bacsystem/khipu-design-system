"use client";

import { useState } from "react";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";
import { EntradaFecha } from "@/components/formularios/entrada-fecha";
import { EntradaHora, textosHora, type TextosEntradaHora } from "@/components/formularios/entrada-hora";
import { dentroDeRango } from "@/lib/calendario";
import type { LocaleFecha } from "@/lib/formato";
import { cambiarFechaHora, estadoFechaHora, limitesHoraDelDia, partirFechaHora, sincronizarFechaHora, unirFechaHora, type CicloHora, type MotivoInvalidoHora } from "@/lib/hora";
import { cn } from "@/lib/utils";

export type TextosEntradaFechaHora = TextosEntradaHora & {
  /** Nombre accesible del campo de la hora. */
  hora: string;
  /** Texto del disparador sin fecha y nombre de su ✕; sin pasarlos, los de `EntradaFecha` en el `locale`. */
  elegirFecha?: string;
  quitarFecha?: string;
};

/**
 * `EntradaFecha` + `EntradaHora` con un solo valor: `"YYYY-MM-DDTHH:mm"` en hora local, sin zona (si la app necesita una, la
 * convierte ella). Vale `""` mientras falte la fecha o la hora, o si el conjunto queda fuera de `min`/`max`; lo ya elegido sigue
 * a la vista. `id` va en el disparador de la fecha (así lo enfoca el `<label htmlFor>`) y la hora usa `<id>-hora`.
 * Es controlado, como sus partes: para vaciar desde fuera una elección a medias (cuando `valor` ya es `""`) remóntalo con `key`.
 */
export function EntradaFechaHora({
  id,
  valor = "",
  onCambio,
  paso,
  min,
  max,
  ciclo,
  disabled,
  limpiable = false,
  nombre,
  invalido,
  describidoPor,
  locale = "es",
  textos,
  mostrarAviso = true,
  onInvalido,
  className,
}: {
  id: string;
  valor?: string;
  onCambio?: (fechaHora: string) => void;
  /** Minutos entre las horas de la lista (30 por defecto). */
  paso?: number;
  /** Límites inclusive `"YYYY-MM-DDTHH:mm"`. */
  min?: string;
  max?: string;
  ciclo?: CicloHora;
  disabled?: boolean;
  /** Una ✕ en cada parte la quita (y el valor pasa a `""`). */
  limpiable?: boolean;
  /** Nombre del `<input type="hidden">` que lleva el valor en un `<form>` nativo. */
  nombre?: string;
  invalido?: boolean;
  describidoPor?: string;
  locale?: LocaleFecha;
  textos?: Partial<TextosEntradaFechaHora>;
  mostrarAviso?: boolean;
  /** El motivo que se ve ahora en la hora, o `null`. */
  onInvalido?: (motivo: MotivoInvalidoHora | null) => void;
  className?: string;
}) {
  const t = { hora: locale === "en" ? "Time" : "Hora", ...textosHora(locale, textos), ...textos };
  const [estado, setEstado] = useState(() => estadoFechaHora(valor));
  const actual = sincronizarFechaHora(estado, valor);
  if (actual !== estado) setEstado(actual);
  const [motivo, setMotivo] = useState<MotivoInvalidoHora | null>(null);

  const a = useAtributosCampo({ id, invalido, describidoPor });
  const idAviso = `${id}-aviso`;
  const aviso = motivo && mostrarAviso ? t.invalido : null;
  const ids = unirIds(a["aria-describedby"], aviso && idAviso);
  const desde = partirFechaHora(min).fecha || undefined;
  const hasta = partirFechaHora(max).fecha || undefined;
  const limites = limitesHoraDelDia(actual.fecha, min, max);
  const enviado = unirFechaHora(actual.fecha, actual.hora, min, max);

  function cambiar(parte: { fecha?: string; hora?: string }) {
    const siguiente = cambiarFechaHora(actual, parte, min, max);
    setEstado(siguiente);
    onCambio?.(siguiente.emitido);
  }

  return (
    <div className={cn("grid min-w-0 content-start gap-1.5", className)}>
      {nombre ? <input type="hidden" name={nombre} value={enviado} disabled={disabled} /> : null}
      <div className="flex min-w-0 flex-wrap items-start gap-2">
        <EntradaFecha
          id={id}
          valor={actual.fecha}
          onCambio={(fecha) => cambiar({ fecha })}
          min={desde}
          max={hasta}
          disabled={disabled}
          limpiable={limpiable}
          placeholder={t.elegirFecha}
          etiquetaLimpiar={t.quitarFecha}
          locale={locale}
          invalido={a.invalido || (actual.fecha !== "" && !dentroDeRango(actual.fecha, desde, hasta))}
          describidoPor={ids}
          // Con `basis` la hora baja de línea antes de que la fecha se recorte; en un hueco más estrecho que la fecha, esta encoge y se
          // recorta con «…» (la fila lleva `min-w-0` para no desbordar el `grid`).
          className="grow basis-48 md:basis-44"
        />
        <EntradaHora
          id={`${id}-hora`}
          etiqueta={t.hora}
          valor={actual.hora}
          onCambio={(hora) => cambiar({ hora })}
          paso={paso}
          min={limites.min}
          max={limites.max}
          ciclo={ciclo}
          disabled={disabled}
          limpiable={limpiable}
          invalido={a.invalido}
          describidoPor={ids}
          locale={locale}
          textos={textos}
          mostrarAviso={false}
          onInvalido={(m) => {
            setMotivo(m);
            onInvalido?.(m);
          }}
          className={ciclo === "12" ? "w-44" : "w-36"}
        />
      </div>
      {aviso ? (
        <p id={idAviso} role="alert" className="text-control text-destructive">
          {aviso}
        </p>
      ) : null}
    </div>
  );
}
