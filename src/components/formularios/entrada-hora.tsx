"use client";

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { CheckIcon, ClockIcon, XIcon } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";
import { CAMPO, POPUP_LISTA } from "@/lib/estilos";
import type { LocaleFecha } from "@/lib/formato";
import { analizarHora, filtrarHoras, formatearHora, listaHoras, sincronizarHora, type BorradorHora, type CicloHora, type EstadoHora, type MotivoInvalidoHora } from "@/lib/hora";
import { PESO_ICONO } from "@/lib/iconos";
import { cn } from "@/lib/utils";

export type TextosEntradaHora = {
  /** Aviso bajo el campo cuando lo tecleado no es una hora o queda fuera de `min`/`max`. */
  invalido: string;
  /** Sufijos de `ciclo="12"`. */
  am: string;
  pm: string;
  /** Nombre accesible del botón que abre la lista. */
  abrir: string;
  /** Nombre accesible de la ✕. */
  quitar: string;
  /** La lista no tiene ninguna hora que ofrecer. */
  vacio: string;
};

const TEXTOS: Record<LocaleFecha, TextosEntradaHora> = {
  es: { invalido: "Hora no válida o fuera del rango permitido.", am: "a. m.", pm: "p. m.", abrir: "Abrir las horas", quitar: "Quitar la hora", vacio: "Sin horas" },
  en: { invalido: "Invalid time or outside the allowed range.", am: "AM", pm: "PM", abrir: "Open the times", quitar: "Clear time", vacio: "No times" },
};

/** Los textos por defecto del idioma (`es` si no se conoce) con los de la app encima. */
export const textosHora = (locale: LocaleFecha, textos?: Partial<TextosEntradaHora>): TextosEntradaHora => ({ ...(locale === "en" ? TEXTOS.en : TEXTOS.es), ...textos });

const BOTON_CAMPO =
  "grid size-6 place-items-center rounded-full text-texto-terciario transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60";

/**
 * Hora que se puede teclear o elegir de una lista (cada `paso` minutos, desde `min`). `valor` es `"HH:mm"` (`"HH:mm:ss"` con
 * `segundos`) en 24 h y `""` sin hora; `ciclo="12"` solo cambia cómo se escribe (a. m./p. m., sin depender del idioma del navegador).
 * Lo que no es una hora o queda fuera de `min`/`max` entrega `""`, se queda a la vista y, al salir del campo o con Enter, se marca
 * con `textos.invalido`; mientras tanto el `<input>` lleva `setCustomValidity`, así un `<form>` nativo no se envía. `onInvalido`
 * dice el motivo visible. Lee el `Campo` que lo envuelve. Como `EntradaFecha`, es controlado: para vaciar desde fuera un texto
 * rechazado (cuando `valor` ya es `""`) remóntalo con `key`.
 */
export function EntradaHora({
  id,
  valor = "",
  onCambio,
  segundos = false,
  paso = 30,
  min,
  max,
  ciclo = "24",
  disabled,
  placeholder,
  limpiable = false,
  nombre,
  invalido,
  describidoPor,
  locale = "es",
  textos,
  mostrarAviso = true,
  onInvalido,
  etiqueta,
  className,
}: {
  id: string;
  valor?: string;
  onCambio?: (hora: string) => void;
  /** El valor lleva segundos (`HH:mm:ss`). */
  segundos?: boolean;
  /** Minutos entre las horas de la lista (30 por defecto). Teclear admite cualquier minuto. */
  paso?: number;
  /** Límites inclusive en 24 h. */
  min?: string;
  max?: string;
  /** `"12"` escribe la hora con a. m./p. m.; el valor sigue en 24 h. */
  ciclo?: CicloHora;
  disabled?: boolean;
  placeholder?: string;
  /** Con algo escrito, una ✕ lo quita: `onCambio("")`. */
  limpiable?: boolean;
  /** Nombre del `<input type="hidden">` que lleva el valor en un `<form>` nativo (`""` si no es válido). */
  nombre?: string;
  /** Marca el campo con error y lo une a su mensaje; dentro de un `Campo` con el mismo `id` se enlaza solo. */
  invalido?: boolean;
  describidoPor?: string;
  /** Idioma de los textos por defecto; no cambia el ciclo de 12/24 h. */
  locale?: LocaleFecha;
  textos?: Partial<TextosEntradaHora>;
  /** `false` no pinta el aviso propio: lo muestra la app con `onInvalido`. El borde rojo y `aria-invalid` siguen. */
  mostrarAviso?: boolean;
  /** El motivo que se ve ahora (`"formato"`, `"rango"`), o `null` cuando desaparece. */
  onInvalido?: (motivo: MotivoInvalidoHora | null) => void;
  /** Nombre accesible del campo cuando no hay un `<label htmlFor>`. */
  etiqueta?: string;
  className?: string;
}) {
  const t = textosHora(locale, textos);
  const opciones = { segundos, ciclo, am: t.am, pm: t.pm, min, max };

  const [estado, setEstado] = useState<EstadoHora>({ visto: valor, borrador: null });
  const vigente = sincronizarHora(estado, valor);
  if (vigente !== estado) setEstado(vigente);
  const { borrador } = vigente;
  const setBorrador = (nuevo: BorradorHora | null) => setEstado((e) => ({ ...e, borrador: nuevo }));

  const texto = borrador ? borrador.texto : formatearHora(valor, opciones);
  const leido = analizarHora(texto, opciones);
  // Lo tecleado no se marca hasta salir del campo («1» pasa por inválido); un `valor` de fuera que no sirve se ve enseguida.
  const visible = borrador && !borrador.avisado ? null : leido.motivo;

  const a = useAtributosCampo({ id, invalido, describidoPor });
  const marcado = a.invalido || visible !== null;
  const idAviso = `${id}-aviso`;
  const aviso = visible && mostrarAviso ? t.invalido : null;

  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const validez = leido.motivo ? t.invalido : "";
  useEffect(() => {
    input?.setCustomValidity(validez);
  }, [input, validez]);

  const avisar = useRef(onInvalido);
  const cambiar = useRef(onCambio);
  useEffect(() => {
    avisar.current = onInvalido;
    cambiar.current = onCambio;
  });
  useEffect(() => {
    if (!visible) return;
    avisar.current?.(visible);
    return () => avisar.current?.(null);
  }, [visible]);

  // Si `min`/`max` cambian y lo que se rechazó ya sirve (p. ej. se eligió otro día), el valor se entrega sin volver a teclear.
  const recuperado = borrador && borrador.emitido === "" ? leido.valor : "";
  useEffect(() => {
    // El padre lo acepta y el `valor` nuevo descarta el borrador.
    if (recuperado) cambiar.current?.(recuperado);
  }, [recuperado]);

  function teclear(nuevo: string) {
    const r = analizarHora(nuevo, opciones);
    setBorrador({ texto: nuevo, emitido: r.valor, avisado: borrador?.avisado === true && r.motivo !== null });
    onCambio?.(r.valor);
  }

  function salir() {
    if (!borrador) return;
    // Lo válido se vuelve a escribir desde `valor` («9:30» → «09:30»).
    setBorrador(leido.motivo ? { ...borrador, avisado: true } : null);
  }

  const horas = listaHoras({ paso, segundos, min, max }).map((h) => formatearHora(h, opciones));
  const elegida = leido.valor ? formatearHora(leido.valor, opciones) : "";
  // A medio teclear, las que empiezan así; con una hora entera (aunque esté fuera de rango) o sin texto, la lista completa.
  const items = leido.motivo === "formato" ? filtrarHoras(horas, texto) : horas;
  // Al abrirse, la lista queda en la hora elegida. Se mueve solo la lista: `scrollIntoView` también movería la página.
  const alElegida = useCallback((nodo: HTMLElement | null) => {
    if (!nodo) return;
    requestAnimationFrame(() => {
      const caja = nodo.closest<HTMLElement>("[data-lista-horas]");
      if (caja) caja.scrollTop = nodo.offsetTop - (caja.clientHeight - nodo.offsetHeight) / 2;
    });
  }, []);
  const conLimpiar = limpiable && texto !== "" && !disabled;

  return (
    <div className={cn("grid min-w-0 content-start gap-1.5", className)}>
      {nombre ? <input type="hidden" name={nombre} value={leido.valor} disabled={disabled} /> : null}
      <AutocompletePrimitive.Root items={items} mode="none" value={texto} onValueChange={(v) => teclear(v)} disabled={disabled} openOnInputClick>
        <div className="relative">
          <AutocompletePrimitive.Input
            id={id}
            ref={setInput}
            aria-label={etiqueta}
            aria-invalid={marcado || undefined}
            aria-describedby={unirIds(a["aria-describedby"], aviso && idAviso)}
            placeholder={placeholder ?? `hh:mm${segundos ? ":ss" : ""}${ciclo === "12" ? ` ${t.am}` : ""}`}
            autoComplete="off"
            onBlur={salir}
            onKeyDown={(e) => {
              // Enter envía el `<form>` sin salir del campo: el aviso llega igual.
              if (e.key === "Enter") salir();
            }}
            className={cn(CAMPO, "tabular-nums", conLimpiar ? "pr-16" : "pr-9", marcado && "border-destructive focus:border-destructive focus:ring-destructive/20")}
          />
          <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-0.5">
            {conLimpiar ? (
              <button
                type="button"
                aria-label={t.quitar}
                title={t.quitar}
                onClick={() => {
                  setBorrador(null);
                  onCambio?.("");
                  input?.focus();
                }}
                className={BOTON_CAMPO}
              >
                <XIcon weight="bold" className="size-3" />
              </button>
            ) : null}
            <AutocompletePrimitive.Trigger aria-label={t.abrir} className={BOTON_CAMPO}>
              <ClockIcon weight={PESO_ICONO} className="size-4" />
            </AutocompletePrimitive.Trigger>
          </div>
        </div>
        <AutocompletePrimitive.Portal>
          <AutocompletePrimitive.Positioner sideOffset={6} className="isolate z-50">
            <AutocompletePrimitive.Popup data-lista-horas="" className={cn(POPUP_LISTA, "relative min-w-40")}>
              <AutocompletePrimitive.Empty className="px-2 py-2 text-control text-muted-foreground empty:hidden">{t.vacio}</AutocompletePrimitive.Empty>
              <AutocompletePrimitive.List>
                {(hora: string) => (
                  <AutocompletePrimitive.Item
                    key={hora}
                    value={hora}
                    ref={hora === elegida ? alElegida : undefined}
                    className="flex w-full cursor-pointer data-disabled:cursor-not-allowed items-center justify-between gap-2 rounded-md px-2 py-1.5 text-control font-medium tabular-nums outline-none select-none data-highlighted:bg-accent/70 data-highlighted:text-accent-foreground"
                  >
                    {hora}
                    {hora === elegida ? <CheckIcon weight="bold" className="size-4 text-primary" /> : null}
                  </AutocompletePrimitive.Item>
                )}
              </AutocompletePrimitive.List>
            </AutocompletePrimitive.Popup>
          </AutocompletePrimitive.Positioner>
        </AutocompletePrimitive.Portal>
      </AutocompletePrimitive.Root>
      {aviso ? (
        <p id={idAviso} role="alert" className="text-control text-destructive">
          {aviso}
        </p>
      ) : null}
    </div>
  );
}
