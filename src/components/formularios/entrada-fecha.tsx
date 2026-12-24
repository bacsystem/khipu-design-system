"use client";

import { CalendarBlankIcon, CaretDownIcon, XIcon } from "@phosphor-icons/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { unirIds, useAtributosCampo, useCampo } from "@/components/formularios/campo-contexto";
import { Calendario } from "@/components/formularios/calendario";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CAMPO, CONTROL_FILTRO, FOCO } from "@/lib/estilos";
import { esLocaleFecha, formatearFecha, type LocaleFecha } from "@/lib/formato";
import { PESO_ICONO } from "@/lib/iconos";
import { cn } from "@/lib/utils";

const TEXTOS: Record<LocaleFecha, { elegir: string; quitar: string }> = {
  es: { elegir: "Elegir fecha", quitar: "Quitar la fecha" },
  en: { elegir: "Pick a date", quitar: "Clear date" },
};

export type PropsEntradaFecha = {
  id: string;
  valor?: string;
  onCambio?: (iso: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  placeholder?: string;
  /** Con una fecha elegida, una ✕ la quita: `onCambio("")`. */
  limpiable?: boolean;
  /** Nombre accesible de la ✕. */
  etiquetaLimpiar?: string;
  /** Idioma de la fecha escrita, del calendario y de los textos por defecto (`placeholder`, `etiquetaLimpiar`); `es` por defecto. */
  locale?: LocaleFecha;
  /** Nombre del `<input type="hidden">` que lleva el ISO en un `<form>` nativo. */
  nombre?: string;
  /** Sin efecto desde 0.5.0: el disparador ya muestra la fecha formateada. Se conserva por compatibilidad. */
  conVistaPrevia?: boolean;
  /** Las dos variantes miden h-control (altura única de control); se conserva por compatibilidad. Igual que StepperNumerico. */
  variante?: "filtro" | "campo";
  /** Píldora de barra de filtros (`CONTROL_FILTRO`) en vez del campo de formulario (`CAMPO`). */
  enBarra?: boolean;
  /** Marca el campo con error (`aria-invalid`, borde rojo de `CAMPO`) y lo une a su mensaje (`aria-describedby`). */
  invalido?: boolean;
  describidoPor?: string;
  /** Se antepone al nombre accesible del disparador, para distinguirlo sin un `<label>` propio (p. ej. «Fecha de inicio»). */
  etiqueta?: string;
  className?: string;
};

/**
 * Fecha con calendario propio en un popover (el selector nativo del navegador no se puede estilizar y cambiaba con
 * cada sistema; en iOS un campo vacío no mostraba nada). Muestra «15 Set 2026»; valor ISO `YYYY-MM-DD`. Para rangos,
 * `EntradaRangoFechas`. `id` va en el disparador, así un `<label htmlFor>` lo enfoca.
 *
 * - `limpiable`: con una fecha elegida, una ✕ la quita (`onCambio("")`). Es lo que necesita un filtro opcional.
 * - `nombre`: además pinta un `<input type="hidden">` con el ISO, para que un `<form>` nativo lo envíe.
 * - `enBarra`: la píldora de las barras de filtro (`CONTROL_FILTRO`), junto a los `Select` de la barra; sin ella, la de un formulario (`CAMPO`).
 */
export function EntradaFecha(props: PropsEntradaFecha) {
  return <EntradaFechaBase {...props} />;
}

/** @internal Lo usan `EntradaFecha`, `EntradaRangoFechas` y `EntradaMes`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaFecha`. */
export function EntradaFechaBase({
  contenido,
  formatear,
  id,
  valor,
  onCambio,
  min,
  max,
  disabled,
  placeholder,
  limpiable = false,
  etiquetaLimpiar,
  locale = "es",
  nombre,
  enBarra = false,
  invalido,
  describidoPor,
  etiqueta,
  className,
}: PropsEntradaFecha & {
  contenido?: (cerrar: () => void) => ReactNode;
  /** Cómo se escribe `valor` en el disparador; `""` muestra el `placeholder`. */
  formatear?: (valor: string) => string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const idioma = esLocaleFecha(locale) ? locale : "es";
  const elegir = placeholder ?? TEXTOS[idioma].elegir;
  const quitar = etiquetaLimpiar ?? TEXTOS[idioma].quitar;
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const disparador = useRef<HTMLButtonElement>(null);
  const conValor = !!valor;
  const texto = valor ? (formatear ? formatear(valor) : formatearFecha(valor, idioma)) : "";
  const conLimpiar = limpiable && conValor && !disabled;
  // Con `Campo`, su etiqueta es todo el nombre del disparador y al llegar el foco tras la ✕ no se oiría que quedó vacío: desde
  // ese momento, y mientras no haya valor, el `placeholder` lo describe. Sin `Campo` ya va en el nombre y se oiría dos veces.
  const campo = useCampo();
  const [vaciado, setVaciado] = useState(false);
  const idVacio = useId();
  const describirVacio = vaciado && !texto && campo !== null && campo.id === id;

  return (
    // En un formulario ocupa el ancho de su contenedor, como `Entrada`; `flex` sin `w-full` no empuja a sus vecinos en una fila.
    // La píldora de barra mide lo que su texto, sin pasar del contenedor.
    <div className={cn("relative h-fit min-w-0", enBarra ? "inline-flex max-w-full" : "flex", className)}>
      {nombre ? <input type="hidden" name={nombre} value={valor ?? ""} /> : null}
      <Popover open={abierto} onOpenChange={setAbierto}>
        <PopoverTrigger
          ref={disparador}
          id={id}
          disabled={disabled}
          aria-invalid={a["aria-invalid"]}
          aria-describedby={describirVacio ? unirIds(idVacio, a["aria-describedby"]) : a["aria-describedby"]}
          render={<button type="button" />}
          className={cn(
            enBarra ? cn(CONTROL_FILTRO, "px-3") : CAMPO,
            "group flex w-full items-center gap-2 text-left",
            // La ✕ va encima del disparador (un botón no puede ir dentro de otro): se le deja su lugar a la derecha.
            conLimpiar && "pr-8",
          )}
        >
          {etiqueta ? <span className="sr-only">{etiqueta}: </span> : null}
          <CalendarBlankIcon weight={PESO_ICONO} className="size-4 shrink-0 text-muted-foreground" />
          <span id={describirVacio ? idVacio : undefined} className={cn("min-w-0 flex-1 truncate tabular-nums", !texto && "text-texto-terciario")}>{texto || elegir}</span>
          {conLimpiar ? null : (
            <CaretDownIcon weight="bold" className="size-3.5 shrink-0 text-texto-terciario transition-transform duration-(--duracion-rapida) ease-salida group-data-popup-open:rotate-180" />
          )}
        </PopoverTrigger>
        {/* Al abrir, el foco va al día elegido (o a hoy), no al botón «Mes anterior»: así las flechas funcionan de inmediato. */}
        <PopoverContent className="w-auto p-3" initialFocus={() => caja.current?.querySelector<HTMLElement>("button[data-iso][tabindex='0']") ?? true}>
          <div ref={caja}>
            {contenido ? (
              contenido(() => setAbierto(false))
            ) : (
              <Calendario
                locale={idioma}
                valor={valor}
                min={min}
                max={max}
                onElegir={(iso) => {
                  onCambio?.(iso);
                  setAbierto(false);
                }}
              />
            )}
          </div>
        </PopoverContent>
      </Popover>
      {conLimpiar ? (
        <button
          type="button"
          aria-label={quitar}
          title={quitar}
          onClick={() => {
            // La ✕ desaparece al vaciar: sin esto el foco cae en `<body>`.
            disparador.current?.focus();
            setVaciado(true);
            onCambio?.("");
          }}
          className={cn("absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-full text-texto-terciario transition-colors hover:bg-secondary hover:text-foreground", FOCO)}
        >
          <XIcon weight="bold" className="size-3" />
        </button>
      ) : null}
    </div>
  );
}
