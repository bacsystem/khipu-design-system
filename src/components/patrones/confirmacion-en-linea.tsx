"use client";

import { ArrowClockwiseIcon, ProhibitIcon } from "@phosphor-icons/react";
import type { IconoComponente } from "@/lib/iconos";
import { AnimatePresence, m } from "motion/react";
import { useState, useTransition } from "react";
import { MovimientoLocal } from "@/components/movimiento";
import { ACCION_SECUNDARIA, BOTON_DESTRUCTIVO } from "@/lib/estilos";
import { CURVA_SALIDA, DURACION } from "@/lib/movimiento";

// La acción sale hacia la izquierda y la confirmación entra desde la derecha (y al revés al cancelar).
const CAMBIO = {
  initial: { opacity: 0, x: 8 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -8 },
  transition: { duration: DURACION.rapida, ease: CURVA_SALIDA },
};

/**
 * Acción irreversible confirmada en línea (sin diálogo): "Revocar" → "¿Revocar de forma permanente? [Sí, revocar] [Cancelar]".
 * `onConfirmar` puede devolver un mensaje de error para mostrarlo debajo.
 *
 * El disparador es el mismo botón neutro que las demás acciones de una fila (`ACCION_SECUNDARIA`, `h-control`, con su ícono): el rojo no se gasta en un botón que solo abre la
 * pregunta. El rojo queda en el botón que confirma (`BOTON_DESTRUCTIVO`); «Cancelar» vuelve a ser neutro.
 */
export function ConfirmacionEnLinea({
  etiqueta,
  pregunta,
  confirmar,
  icon: Icon = ProhibitIcon,
  textoCancelar = "Cancelar",
  onConfirmar,
}: {
  etiqueta: string;
  pregunta: string;
  confirmar: string;
  icon?: IconoComponente;
  /** El texto del botón que cierra la pregunta sin hacer nada; por defecto «Cancelar» (pásalo traducido en otro idioma). */
  textoCancelar?: string;
  onConfirmar: () => Promise<string | null | void>;
}) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, startTransition] = useTransition();

  function ejecutar() {
    setError(null);
    startTransition(async () => {
      const resultado = await onConfirmar();
      if (resultado) {
        setError(resultado);
        return;
      }
      setAbierto(false);
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      {/* `relative`: `popLayout` saca de flujo el bloque que sale y lo posiciona contra este contenedor. */}
      <div className="relative flex items-center justify-end">
        <MovimientoLocal><AnimatePresence mode="popLayout" initial={false}>
          {abierto ? (
            <m.div key="confirmar" {...CAMBIO} className="flex flex-wrap items-center justify-end gap-1">
              <span className="mr-1 text-right text-etiqueta text-muted-foreground">{pregunta}</span>
              <button type="button" disabled={pendiente} onClick={ejecutar} className={BOTON_DESTRUCTIVO}>
                {pendiente ? <ArrowClockwiseIcon weight="bold" className="size-3.5 animate-spin" /> : <Icon className="size-3.5" />}
                {confirmar}
              </button>
              <button type="button" disabled={pendiente} onClick={() => setAbierto(false)} className={ACCION_SECUNDARIA}>
                {textoCancelar}
              </button>
            </m.div>
          ) : (
            <m.div key="accion" {...CAMBIO}>
              <button type="button" onClick={() => setAbierto(true)} className={ACCION_SECUNDARIA}>
                <Icon className="size-3.5" />
                {etiqueta}
              </button>
            </m.div>
          )}
        </AnimatePresence></MovimientoLocal>
      </div>
      {error ? <span className="text-etiqueta text-destructive-texto">{error}</span> : null}
    </div>
  );
}
