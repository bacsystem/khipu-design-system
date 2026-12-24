"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { DIAS_SEMANA, DIAS_SEMANA_EN, acotarFecha, dentroDeRango, desdeIso, elegirEnRango, hoyIso, nombreMes, primerMesVisible, semanasDelMes, sumarAlMes, sumarDias, sumarMeses, type RangoFechas } from "@/lib/calendario";
import { esLocaleFecha, formatearFecha, type LocaleFecha } from "@/lib/formato";
import { FOCO, FOCO_CONTORNO, OBJETIVO_TACTIL } from "@/lib/estilos";
import { cn } from "@/lib/utils";

// Deshabilitada, se atenúa el icono y no el botón: su anillo de foco tiene que seguir viéndose.
/** @internal Lo usan `Calendario` y `EntradaMes`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `Calendario`. */
export const BOTON_MES = cn(
  OBJETIVO_TACTIL,
  FOCO_CONTORNO,
  "grid size-8 place-items-center rounded-full text-muted-foreground transition-colors duration-(--duracion-rapida) ease-salida outline-none hover:bg-secondary hover:text-foreground aria-disabled:cursor-not-allowed aria-disabled:[&_svg]:opacity-30 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground",
);

// En colores forzados el fondo y el color del texto se anulan: los estados de una fecha necesitan borde o subrayado.
/** @internal Lo usan `Calendario` y `EntradaMes`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `Calendario`. */
export const MARCA_ELEGIDA = "forced-colors:border-2";
/** @internal Lo usan `Calendario` y `EntradaMes`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `Calendario`. */
export const MARCA_ACTUAL = "forced-colors:underline forced-colors:underline-offset-4";

export type TextosCalendario = {
  hoy: string;
  anterior: string;
  siguiente: string;
  /** Se suman al nombre accesible de los extremos del tramo (`modo="rango"`). */
  inicio: string;
  fin: string;
};

const TEXTOS: Record<LocaleFecha, TextosCalendario> = {
  es: { hoy: "Hoy", anterior: "Mes anterior", siguiente: "Mes siguiente", inicio: "inicio", fin: "fin" },
  en: { hoy: "Today", anterior: "Previous month", siguiente: "Next month", inicio: "start", fin: "end" },
};

/** El mismo corte que `md` de Tailwind. */
const ANCHO_DOS_MESES = "(min-width: 48rem)";
const suscribirAncho = (avisar: () => void) => {
  const consulta = window.matchMedia(ANCHO_DOS_MESES);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
};
const cabenDos = () => window.matchMedia(ANCHO_DOS_MESES).matches;
// En el servidor, uno: así la hidratación coincide y el segundo mes llega en el commit siguiente.
const enServidor = () => false;

export type PropsCalendario = {
  min?: string;
  max?: string;
  /** Botón «Hoy» al pie (si hoy está dentro de `min`/`max`). */
  conHoy?: boolean;
  /** Idioma de los textos y de los nombres de mes y de día (`es` por defecto; otro valor cae en `es`). */
  locale?: LocaleFecha;
  /** Sustituye textos sueltos de los de `locale`. */
  textos?: Partial<TextosCalendario>;
  /** Con `2`, dos meses lado a lado desde `md` y uno por debajo. */
  meses?: 1 | 2;
  /** Día que recibe el foco al abrir, si no es el de `valor` (p. ej. el final del tramo). */
  focoInicial?: string;
  className?: string;
} & (
  | { modo?: "fecha"; valor?: string; onElegir: (iso: string) => void }
  /** Tramo de fechas: `onElegir` recibe el rango tras cada clic (ver `elegirEnRango`). */
  | { modo: "rango"; valor?: RangoFechas; onElegir: (rango: RangoFechas) => void }
);

/**
 * Calendario (lunes a domingo) para elegir una fecha o, con `modo="rango"`, un tramo. Fechas ISO `YYYY-MM-DD`. Teclado como el patrón de
 * grilla de fechas de WAI-ARIA: flechas (día / semana), RePág/AvPág (mes; con Shift, año), Inicio/Fin (semana),
 * Enter o Espacio para elegir; con `min`/`max` el teclado se detiene en el primer y el último día habilitado. Hoy va marcado con el acento; la fecha elegida, en el color de la acción principal.
 * Con `min`/`max`, la cabecera no pasa a un mes sin días habilitados y un `valor` fuera de rango abre en el límite más cercano.
 * Lo usan `EntradaFecha` y `EntradaRangoFechas` dentro de un popover; también sirve suelto (p. ej. en un panel).
 */
export function Calendario(props: PropsCalendario) {
  const { min, max, conHoy = true, locale = "es", meses = 1, focoInicial, className } = props;
  const idioma = esLocaleFecha(locale) ? locale : "es";
  const textos = { ...TEXTOS[idioma], ...props.textos };
  const diasSemana = idioma === "en" ? DIAS_SEMANA_EN : DIAS_SEMANA;
  const dos = useSyncExternalStore(suscribirAncho, cabenDos, enServidor) && meses === 2;
  const cuantos = dos ? 2 : 1;
  const tramo: RangoFechas = props.modo === "rango" ? (props.valor ?? {}) : {};
  const valor = props.modo === "rango" ? undefined : props.valor;
  const hoy = hoyIso();
  const pedido = [focoInicial, valor, tramo.desde, tramo.hasta].find((f) => desdeIso(f)) ?? hoy;
  const [focoPedido, setFoco] = useState(pedido);
  const [vista, setVista] = useState((desdeIso(tramo.desde) ? (tramo.desde as string) : pedido).slice(0, 7));
  // El día del tabulador siempre está habilitado: un `valor` (o hoy) fuera de `min`/`max` lleva al límite más cercano.
  const foco = acotarFecha(focoPedido, min, max);
  const [enfocar, setEnfocar] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const primerMes = primerMesVisible(vista, foco.slice(0, 7), cuantos, min, max);
  const visibles = Array.from({ length: cuantos }, (_, i) => sumarAlMes(primerMes, i));
  // Meses vecinos sin ningún día habilitado: la flecha de la cabecera no lleva allí.
  const sinAnterior = !!min && sumarDias(`${primerMes}-01`, -1) < min;
  const sinSiguiente = !!max && `${sumarAlMes(primerMes, cuantos)}-01` > max;

  function elegir(iso: string) {
    if (props.modo === "rango") props.onElegir(elegirEnRango(tramo, iso));
    else props.onElegir(iso);
  }

  /** La cabecera avanza de a un mes, con uno o con dos a la vista. */
  function pasarMes(n: number) {
    setVista(sumarAlMes(primerMes, n));
    setFoco(sumarMeses(foco, n));
  }

  // Solo después de navegar con el teclado: al abrir, el foco lo pone el popover (en el día elegido o en hoy).
  useEffect(() => {
    if (!enfocar) return;
    caja.current?.querySelector<HTMLButtonElement>(`[data-iso="${foco}"]`)?.focus();
    setEnfocar(false);
  }, [enfocar, foco]);

  function mover(nuevo: string) {
    setVista(primerMesVisible(primerMes, nuevo.slice(0, 7), cuantos, min, max));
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

  const conTramo = !!tramo.desde && !!tramo.hasta && tramo.desde < tramo.hasta;

  return (
    <div ref={caja} className={cn("grid gap-2", dos ? "grid-cols-[17.5rem_17.5rem] gap-x-4" : "w-[17.5rem]", className)}>
      {visibles.map((visible, indice) => {
        const anio = Number(visible.slice(0, 4));
        const mes = Number(visible.slice(5, 7)) - 1;
        return (
          <div key={indice} className="grid content-start gap-2">
            <div className="flex items-center justify-between">
              {/* `aria-disabled` y no `disabled`: la flecha recién usada no pierde el foco al llegar al límite. */}
              {indice === 0 ? (
                <button
                  type="button"
                  aria-label={textos.anterior}
                  aria-disabled={sinAnterior || undefined}
                  className={BOTON_MES}
                  onClick={() => {
                    if (!sinAnterior) pasarMes(-1);
                  }}
                >
                  <CaretLeftIcon weight="bold" className="size-4" />
                </button>
              ) : (
                <span className="size-8" />
              )}
              <span aria-live="polite" className="text-cuerpo font-semibold text-foreground">
                {nombreMes(anio, mes, idioma)}
              </span>
              {indice === cuantos - 1 ? (
                <button
                  type="button"
                  aria-label={textos.siguiente}
                  aria-disabled={sinSiguiente || undefined}
                  className={BOTON_MES}
                  onClick={() => {
                    if (!sinSiguiente) pasarMes(1);
                  }}
                >
                  <CaretRightIcon weight="bold" className="size-4" />
                </button>
              ) : (
                <span className="size-8" />
              )}
            </div>

            <table role="grid" aria-label={nombreMes(anio, mes, idioma)} aria-multiselectable={props.modo === "rango" || undefined} onKeyDown={teclado} className="w-full border-collapse">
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
                      // Con dos meses a la vista, el del vecino ya está en el otro: celda vacía para no repetir el día.
                      if (dos && !d.delMes) return <td key={d.iso} role="gridcell" className="p-0.5" />;
                      const esInicio = d.iso === tramo.desde;
                      const esFin = d.iso === tramo.hasta;
                      const enTramo = conTramo && d.iso >= (tramo.desde as string) && d.iso <= (tramo.hasta as string);
                      const elegido = d.iso === valor || esInicio || esFin;
                      const esHoy = d.iso === hoy;
                      const habilitado = dentroDeRango(d.iso, min, max);
                      const extremo = [esInicio && textos.inicio, esFin && textos.fin].filter(Boolean);
                      return (
                        <td
                          key={d.iso}
                          role="gridcell"
                          aria-selected={elegido || enTramo}
                          className={cn("p-0.5 text-center", enTramo && "bg-secondary", enTramo && esInicio && "rounded-l-full", enTramo && esFin && "rounded-r-full")}
                        >
                          <button
                            type="button"
                            data-iso={d.iso}
                            tabIndex={d.iso === foco ? 0 : -1}
                            disabled={!habilitado}
                            aria-current={esHoy ? "date" : undefined}
                            aria-label={[formatearFecha(d.iso, idioma), ...extremo].join(", ")}
                            onClick={() => {
                              // Uno del mes vecino: se muestra su mes. El botón (y su foco) se conserva: su semana está en las dos grillas.
                              if (!d.delMes) setFoco(d.iso);
                              elegir(d.iso);
                            }}
                            // Chrome enfoca en el mousedown: cambiar de mes aquí movería la celda y el clic caería en otro día.
                            onFocus={() => {
                              if (d.delMes) setFoco(d.iso);
                            }}
                            className={cn(
                              "mx-auto grid size-9 place-items-center rounded-full text-control tabular-nums transition-colors duration-(--duracion-rapida) ease-salida",
                              FOCO,
                              d.delMes ? "text-foreground" : "text-texto-terciario",
                              !elegido && "hover:bg-secondary",
                              esHoy && !elegido && "bg-acento-suave font-semibold text-acento-texto dark:text-acento",
                              elegido && "bg-primary font-semibold text-primary-foreground",
                              elegido && MARCA_ELEGIDA,
                              // Un día intermedio del rango: punteado, distinto de los extremos y de los de fuera.
                              enTramo && !elegido && "forced-colors:border forced-colors:border-dashed",
                              esHoy && MARCA_ACTUAL,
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
          </div>
        );
      })}

      {conHoy && dentroDeRango(hoy, min, max) ? (
        <div className={cn("flex justify-end", dos && "col-span-2")}>
          <button
            type="button"
            onClick={() => elegir(hoy)}
            className={cn("h-7 rounded-full px-3 text-control font-medium text-foreground transition-colors hover:bg-secondary", FOCO_CONTORNO)}
          >
            {textos.hoy}
          </button>
        </div>
      ) : null}
    </div>
  );
}
