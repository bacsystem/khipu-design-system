"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BOTON_MES } from "@/components/formularios/calendario";
import { EntradaFechaBase, type PropsEntradaFecha } from "@/components/formularios/entrada-fecha";
import { acotarMes, esMesIso, hoyIso, nombreMes, sumarAlMes } from "@/lib/calendario";
import { ACTUAL_FORZADO, FOCO, SELECCION_FORZADA } from "@/lib/estilos";
import { esLocaleFecha, type LocaleFecha } from "@/lib/formato";
import { cn } from "@/lib/utils";

const TEXTOS: Record<LocaleFecha, { elegir: string; quitar: string; anterior: string; siguiente: string; intl: string }> = {
  // `es-PE` escribe «setiembre», como el calendario.
  es: { elegir: "Elegir mes", quitar: "Quitar el mes", anterior: "Año anterior", siguiente: "Año siguiente", intl: "es-PE" },
  en: { elegir: "Pick a month", quitar: "Clear month", anterior: "Previous year", siguiente: "Next year", intl: "en" },
};

/** «Setiembre 2026»; lo que no es un mes queda sin texto (se muestra el `placeholder`). */
const escribirMes = (valor: string, idioma: LocaleFecha) => (esMesIso(valor) ? nombreMes(Number(valor.slice(0, 4)), Number(valor.slice(5)) - 1, idioma) : "");

export type PropsEntradaMes = Omit<PropsEntradaFecha, "valor" | "onCambio" | "min" | "max" | "conVistaPrevia" | "variante"> & {
  /** Mes elegido, `YYYY-MM`. */
  valor?: string;
  onCambio?: (mes: string) => void;
  /** Primer mes que se puede elegir, `YYYY-MM`. */
  min?: string;
  /** Último mes que se puede elegir, `YYYY-MM`. */
  max?: string;
  etiquetaAnioAnterior?: string;
  etiquetaAnioSiguiente?: string;
};

/**
 * @internal Lo usa `EntradaMes`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMes`.
 */
export function CalendarioMes({
  valor,
  onElegir,
  min,
  max,
  locale,
  etiquetaAnioAnterior,
  etiquetaAnioSiguiente,
}: Pick<PropsEntradaMes, "valor" | "min" | "max" | "etiquetaAnioAnterior" | "etiquetaAnioSiguiente"> & { locale: LocaleFecha; onElegir: (mes: string) => void }) {
  const textos = TEXTOS[locale];
  const hoy = hoyIso().slice(0, 7);
  const [focoPedido, setFoco] = useState(esMesIso(valor) ? valor : hoy);
  // El mes del tabulador siempre está habilitado: fuera de `min`/`max` se abre en el límite más cercano.
  const foco = acotarMes(focoPedido, min, max);
  // Solo tras navegar con el teclado: al abrir, el foco lo pone el popover.
  const enfocar = useRef(false);
  const caja = useRef<HTMLDivElement>(null);
  const anio = Number(foco.slice(0, 4));
  const nombre = new Intl.DateTimeFormat(textos.intl, { month: "long" });
  const meses = Array.from({ length: 12 }, (_, i) => {
    const texto = nombre.format(new Date(2000, i, 1));
    return { mes: `${anio}-${String(i + 1).padStart(2, "0")}`, texto: texto.charAt(0).toUpperCase() + texto.slice(1) };
  });
  const habilitado = (mes: string) => acotarMes(mes, min, max) === mes;
  const sinAnterior = !habilitado(`${anio - 1}-12`);
  const sinSiguiente = !habilitado(`${anio + 1}-01`);

  const llevarFoco = (mes: string) => caja.current?.querySelector<HTMLButtonElement>(`[data-iso="${mes}"]`)?.focus();
  useEffect(() => {
    if (!enfocar.current) return;
    enfocar.current = false;
    llevarFoco(foco);
  }, [foco]);

  function teclado(e: KeyboardEvent<HTMLTableElement>) {
    // Un mes deshabilitado puede tener el foco (un clic se lo da), pero las teclas no parten de él.
    const enfocado = (e.target as Partial<HTMLElement>).dataset?.iso;
    const origen = enfocado && habilitado(enfocado) ? enfocado : foco;
    const saltos: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 };
    const destino = e.key === "Home" ? `${origen.slice(0, 4)}-01` : e.key === "End" ? `${origen.slice(0, 4)}-12` : e.key in saltos ? sumarAlMes(origen, saltos[e.key]) : null;
    if (destino === null) return;
    e.preventDefault();
    // La tecla llega hasta `min`/`max` y no pasa.
    const nuevo = acotarMes(destino, min, max);
    // Sin cambio de estado no corre el efecto: el foco se pone aquí y no queda nada pendiente.
    if (nuevo === foco) return llevarFoco(nuevo);
    enfocar.current = true;
    setFoco(nuevo);
  }

  return (
    <div ref={caja} className="grid w-[17.5rem] gap-2">
      <div className="flex items-center justify-between">
        {/* `aria-disabled` y no `disabled`: la flecha recién usada no pierde el foco al llegar al límite. */}
        <button
          type="button"
          aria-label={etiquetaAnioAnterior ?? textos.anterior}
          aria-disabled={sinAnterior || undefined}
          className={BOTON_MES}
          onClick={() => {
            if (!sinAnterior) setFoco(sumarAlMes(foco, -12));
          }}
        >
          <CaretLeftIcon weight="bold" className="size-4" />
        </button>
        <span aria-live="polite" className="text-cuerpo font-semibold text-foreground tabular-nums">
          {anio}
        </span>
        <button
          type="button"
          aria-label={etiquetaAnioSiguiente ?? textos.siguiente}
          aria-disabled={sinSiguiente || undefined}
          className={BOTON_MES}
          onClick={() => {
            if (!sinSiguiente) setFoco(sumarAlMes(foco, 12));
          }}
        >
          <CaretRightIcon weight="bold" className="size-4" />
        </button>
      </div>
      <table role="grid" aria-label={String(anio)} onKeyDown={teclado} className="w-full table-fixed border-collapse">
        <tbody>
          {[0, 3, 6, 9].map((inicio) => (
            <tr key={inicio}>
              {meses.slice(inicio, inicio + 3).map((m, i) => {
                const elegido = m.mes === valor && habilitado(m.mes);
                const libre = habilitado(m.mes);
                return (
                  <td key={inicio + i} role="gridcell" aria-selected={elegido} className="p-0.5">
                    <button
                      type="button"
                      data-iso={m.mes}
                      tabIndex={m.mes === foco ? 0 : -1}
                      aria-disabled={!libre || undefined}
                      aria-current={m.mes === hoy ? "date" : undefined}
                      aria-label={`${m.texto} ${anio}`}
                      onClick={() => {
                        if (libre) onElegir(m.mes);
                      }}
                      // Uno deshabilitado no puede ser el del tabulador.
                      onFocus={() => {
                        if (libre) setFoco(m.mes);
                      }}
                      className={cn(
                        "h-control w-full rounded-full text-control transition-colors duration-(--duracion-rapida) ease-salida",
                        FOCO,
                        !elegido && libre && "text-foreground hover:bg-secondary",
                        m.mes === hoy && !elegido && "bg-acento-suave font-semibold text-acento-texto dark:text-acento",
                        elegido && "bg-primary font-semibold text-primary-foreground",
                        elegido && SELECCION_FORZADA,
                        m.mes === hoy && ACTUAL_FORZADO,
                        !libre && "cursor-not-allowed text-foreground opacity-30",
                      )}
                    >
                      {m.texto}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Mes y año (un período) con una grilla de 12 meses en un popover. Valor `YYYY-MM`; muestra «Setiembre 2026». Mismas props que
 * `EntradaFecha` donde aplican (`limpiable`, `nombre`, `enBarra`, `invalido`…); `min`/`max` son meses. Un valor que no es un mes deja el
 * `placeholder`; uno fuera de `min`/`max` no sale elegido y la grilla abre en el límite más cercano. Teclado: flechas (un mes en horizontal,
 * tres en vertical), RePág/AvPág (año), Inicio/Fin (enero/diciembre).
 */
export function EntradaMes({ valor, onCambio, min, max, locale = "es", placeholder, etiquetaLimpiar, etiquetaAnioAnterior, etiquetaAnioSiguiente, ...resto }: PropsEntradaMes) {
  const idioma = esLocaleFecha(locale) ? locale : "es";
  return (
    <EntradaFechaBase
      {...resto}
      valor={valor}
      onCambio={onCambio}
      locale={idioma}
      placeholder={placeholder ?? TEXTOS[idioma].elegir}
      etiquetaLimpiar={etiquetaLimpiar ?? TEXTOS[idioma].quitar}
      formatear={(v) => escribirMes(v, idioma)}
      contenido={(cerrar) => (
        <CalendarioMes
          valor={valor}
          min={min}
          max={max}
          locale={idioma}
          etiquetaAnioAnterior={etiquetaAnioAnterior}
          etiquetaAnioSiguiente={etiquetaAnioSiguiente}
          onElegir={(mes) => {
            onCambio?.(mes);
            cerrar();
          }}
        />
      )}
    />
  );
}
