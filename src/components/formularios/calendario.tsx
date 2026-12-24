"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { DIAS_SEMANA, DIAS_SEMANA_EN, acotarFecha, dentroDeRango, desdeIso, hoyIso, nombreMes, semanasDelMes, sumarDias, sumarMeses } from "@/lib/calendario";
import { esLocaleFecha, formatearFecha, type LocaleFecha } from "@/lib/formato";
import { OBJETIVO_TACTIL } from "@/lib/estilos";
import { cn } from "@/lib/utils";

// Deshabilitada, se atenúa el icono y no el botón: su anillo de foco tiene que seguir viéndose.
const BOTON_MES = cn(
  OBJETIVO_TACTIL,
  "grid size-8 place-items-center rounded-full text-muted-foreground transition-colors duration-(--duracion-rapida) ease-salida outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-acento/55 aria-disabled:cursor-not-allowed aria-disabled:[&_svg]:opacity-30 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground",
);

const TEXTOS: Record<LocaleFecha, { hoy: string; anterior: string; siguiente: string }> = {
  es: { hoy: "Hoy", anterior: "Mes anterior", siguiente: "Mes siguiente" },
  en: { hoy: "Today", anterior: "Previous month", siguiente: "Next month" },
};

/**
 * Calendario de un mes (lunes a domingo) para elegir una fecha. Valor ISO `YYYY-MM-DD`. Teclado como el patrón de
 * grilla de fechas de WAI-ARIA: flechas (día / semana), RePág/AvPág (mes; con Shift, año), Inicio/Fin (semana),
 * Enter o Espacio para elegir; con `min`/`max` el teclado se detiene en el primer y el último día habilitado. Hoy va marcado con el acento; la fecha elegida, en el color de la acción principal.
 * Con `min`/`max`, la cabecera no pasa a un mes sin días habilitados y un `valor` fuera de rango abre en el límite más cercano.
 * Lo usa `EntradaFecha` dentro de un popover; también sirve suelto (p. ej. en un panel).
 */
export function Calendario({
  valor,
  onElegir,
  min,
  max,
  conHoy = true,
  locale = "es",
  className,
}: {
  valor?: string;
  onElegir: (iso: string) => void;
  min?: string;
  max?: string;
  /** Botón «Hoy» al pie (si hoy está dentro de `min`/`max`). */
  conHoy?: boolean;
  /** Idioma de los textos y de los nombres de mes y de día (`es` por defecto; otro valor cae en `es`). */
  locale?: LocaleFecha;
  className?: string;
}) {
  const idioma = esLocaleFecha(locale) ? locale : "es";
  const textos = TEXTOS[idioma];
  const diasSemana = idioma === "en" ? DIAS_SEMANA_EN : DIAS_SEMANA;
  const hoy = hoyIso();
  const inicial = desdeIso(valor) ? (valor as string) : hoy;
  const [focoPedido, setFoco] = useState(inicial);
  // El día del tabulador siempre está habilitado: un `valor` (o hoy) fuera de `min`/`max` lleva al límite más cercano.
  const foco = acotarFecha(focoPedido, min, max);
  const [enfocar, setEnfocar] = useState(false);
  const grilla = useRef<HTMLTableElement>(null);
  const fechaFoco = desdeIso(foco) ?? new Date();
  const anio = fechaFoco.getFullYear();
  const mes = fechaFoco.getMonth();
  const primero = `${foco.slice(0, 7)}-01`;
  // Meses vecinos sin ningún día habilitado: la flecha de la cabecera no lleva allí.
  const sinAnterior = !!min && sumarDias(primero, -1) < min;
  const sinSiguiente = !!max && sumarMeses(primero, 1) > max;

  // Solo después de navegar con el teclado: al abrir, el foco lo pone el popover (en el día elegido o en hoy).
  useEffect(() => {
    if (!enfocar) return;
    grilla.current?.querySelector<HTMLButtonElement>(`[data-iso="${foco}"]`)?.focus();
    setEnfocar(false);
  }, [enfocar, foco]);

  function mover(nuevo: string) {
    setFoco(nuevo);
    setEnfocar(true);
  }

  function teclado(e: KeyboardEvent<HTMLTableElement>) {
    // Las flechas parten del día que tiene el foco: uno del mes vecino puede tenerlo sin ser `foco`.
    const origen = (e.target as Partial<HTMLElement>).dataset?.iso ?? foco;
    const diaSemana = ((desdeIso(origen)?.getDay() ?? 1) + 6) % 7;
    const destino: Record<string, () => string> = {
      ArrowLeft: () => sumarDias(origen, -1),
      ArrowRight: () => sumarDias(origen, 1),
      ArrowUp: () => sumarDias(origen, -7),
      ArrowDown: () => sumarDias(origen, 7),
      PageUp: () => sumarMeses(origen, e.shiftKey ? -12 : -1),
      PageDown: () => sumarMeses(origen, e.shiftKey ? 12 : 1),
      Home: () => sumarDias(origen, -diaSemana),
      End: () => sumarDias(origen, 6 - diaSemana),
    };
    const calcular = destino[e.key];
    if (!calcular) return;
    e.preventDefault();
    // Un día fuera de `min`/`max` no puede tener el foco: la tecla llega hasta el límite y, ya en él, no cambia el mes.
    const nuevo = acotarFecha(calcular(), min, max);
    if (nuevo !== origen) mover(nuevo);
  }

  return (
    <div className={cn("grid w-[17.5rem] gap-2", className)}>
      <div className="flex items-center justify-between">
        {/* `aria-disabled` y no `disabled`: la flecha recién usada no pierde el foco al llegar al límite. */}
        <button
          type="button"
          aria-label={textos.anterior}
          aria-disabled={sinAnterior || undefined}
          className={BOTON_MES}
          onClick={() => {
            if (!sinAnterior) setFoco(sumarMeses(foco, -1));
          }}
        >
          <CaretLeftIcon weight="bold" className="size-4" />
        </button>
        <span aria-live="polite" className="text-cuerpo font-semibold text-foreground">
          {nombreMes(anio, mes, idioma)}
        </span>
        <button
          type="button"
          aria-label={textos.siguiente}
          aria-disabled={sinSiguiente || undefined}
          className={BOTON_MES}
          onClick={() => {
            if (!sinSiguiente) setFoco(sumarMeses(foco, 1));
          }}
        >
          <CaretRightIcon weight="bold" className="size-4" />
        </button>
      </div>

      <table ref={grilla} role="grid" aria-label={nombreMes(anio, mes, idioma)} onKeyDown={teclado} className="w-full border-collapse">
        <thead>
          <tr>
            {diasSemana.map((d) => (
              <th key={d.largo} scope="col" className="pb-1 text-center text-etiqueta font-medium text-texto-terciario">
                <abbr title={d.largo} className="no-underline">
                  {d.corto}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanasDelMes(anio, mes).map((semana) => (
            <tr key={semana[0].iso}>
              {semana.map((d) => {
                const elegido = d.iso === valor;
                const esHoy = d.iso === hoy;
                const habilitado = dentroDeRango(d.iso, min, max);
                return (
                  <td key={d.iso} role="gridcell" aria-selected={elegido} className="p-0.5 text-center">
                    <button
                      type="button"
                      data-iso={d.iso}
                      tabIndex={d.iso === foco ? 0 : -1}
                      disabled={!habilitado}
                      aria-current={esHoy ? "date" : undefined}
                      aria-label={formatearFecha(d.iso, idioma)}
                      onClick={() => {
                        // Uno del mes vecino: se muestra su mes. El botón (y su foco) se conserva: su semana está en las dos grillas.
                        if (!d.delMes) setFoco(d.iso);
                        onElegir(d.iso);
                      }}
                      // Chrome enfoca en el mousedown: cambiar de mes aquí movería la celda y el clic caería en otro día.
                      onFocus={() => {
                        if (d.delMes) setFoco(d.iso);
                      }}
                      className={cn(
                        "mx-auto grid size-9 place-items-center rounded-full text-control tabular-nums transition-colors duration-(--duracion-rapida) ease-salida outline-none focus-visible:ring-2 focus-visible:ring-acento-texto dark:focus-visible:ring-acento",
                        d.delMes ? "text-foreground" : "text-texto-terciario",
                        !elegido && "hover:bg-secondary",
                        esHoy && !elegido && "bg-acento-suave font-semibold text-acento-texto dark:text-acento",
                        elegido && "bg-primary font-semibold text-primary-foreground",
                        !habilitado && "pointer-events-none opacity-30",
                      )}
                    >
                      {d.dia}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {conHoy && dentroDeRango(hoy, min, max) ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onElegir(hoy)}
            className="h-7 rounded-full px-3 text-control font-medium text-foreground transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-acento/55 focus-visible:outline-none"
          >
            {textos.hoy}
          </button>
        </div>
      ) : null}
    </div>
  );
}
