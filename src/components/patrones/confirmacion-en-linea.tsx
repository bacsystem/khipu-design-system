"use client";

import { ArrowClockwiseIcon, ProhibitIcon } from "@phosphor-icons/react";
import type { IconoComponente } from "@/lib/iconos";
import { AnimatePresence, m, useIsPresent } from "motion/react";
import { type ComponentProps, useId, useLayoutEffect, useRef, useState, useTransition } from "react";
import { MovimientoLocal } from "@/components/movimiento";
import { ACCION_SECUNDARIA, BOTON_DESTRUCTIVO } from "@/lib/estilos";
import { destinoFocoConfirmacion } from "@/lib/foco-confirmacion";
import { CURVA_SALIDA, DURACION } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

// La acción sale hacia la izquierda y la confirmación entra desde la derecha (y al revés al cancelar).
const CAMBIO = {
  initial: { opacity: 0, x: 8 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -8 },
  transition: { duration: DURACION.rapida, ease: CURVA_SALIDA },
};

// Mientras la acción está pendiente los botones no usan `disabled`: el navegador sacaría el foco al `body`. Se ven y se portan igual.
const EN_ESPERA = "aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:active:scale-100";

/** El bloque que sale sigue en el DOM mientras se anima: `inert` para que Tab no caiga en él. */
function Bloque(props: ComponentProps<typeof m.div>) {
  const presente = useIsPresent();
  return <m.div {...CAMBIO} inert={!presente} {...props} />;
}

/**
 * Acción irreversible confirmada en línea (sin diálogo): "Revocar" → "¿Revocar de forma permanente? [Sí, revocar] [Cancelar]".
 * `onConfirmar` puede devolver un mensaje de error para mostrarlo debajo.
 *
 * El foco sigue a la persona: al abrir va a «Cancelar» (un Enter repetido no confirma), al cancelar o terminar bien vuelve al disparador y
 * con error se queda en el botón de confirmar. Si al confirmar el consumidor desmonta el componente, `focoTrasConfirmar` dice adónde ir.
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
  focoTrasConfirmar,
}: {
  etiqueta: string;
  pregunta: string;
  confirmar: string;
  icon?: IconoComponente;
  /** El texto del botón que cierra la pregunta sin hacer nada; por defecto «Cancelar» (pásalo traducido en otro idioma). */
  textoCancelar?: string;
  onConfirmar: () => Promise<string | null | void>;
  /**
   * Adónde va el foco tras confirmar con éxito, cuando el consumidor desmonta este componente (la fila cambia y la acción desaparece).
   * Se llama cuando el componente, ya confirmado, sale de pantalla (antes de que `onConfirmar` resuelva o después), y solo con el foco
   * dentro de él o en el `body`; si devuelve un elemento, recibe el foco. Tras un éxito sin desmontar sigue armado hasta la siguiente
   * apertura: la función debe leer el estado del momento en que se la llama (el DOM, una `ref`), no el de cuando se confirmó.
   */
  focoTrasConfirmar?: () => HTMLElement | null | undefined;
}) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, startTransition] = useTransition();

  const idPregunta = useId();
  const idError = useId();
  const contenedor = useRef<HTMLDivElement>(null);
  // El botón de destino todavía no existe cuando se decide: lo enfoca su `ref` al montarse.
  const focoPendiente = useRef<"cancelar" | "disparador" | null>(null);
  // Una `ref` y no `pendiente`: el estado llega un render tarde y un segundo Enter inmediato pasaría.
  const enCurso = useRef(false);
  // Lo que hay que llamar si el componente se desmonta después de confirmar.
  const trasConfirmar = useRef<(() => HTMLElement | null | undefined) | null>(null);

  const destino = (evento: "abrir" | "cancelar" | "exito") => {
    const activo = document.activeElement;
    const focoDentro = activo === null || activo === document.body || Boolean(contenedor.current?.contains(activo));
    return destinoFocoConfirmacion(evento, { focoDentro, montado: contenedor.current !== null, hayDestinoExterno: focoTrasConfirmar !== undefined });
  };
  // La limpieza de un efecto de layout corre al quitar el componente, tarde lo que tarde el consumidor, y todavía ve dónde estaba el foco.
  useLayoutEffect(() => {
    const nodo = contenedor.current;
    return () => {
      const ir = trasConfirmar.current;
      const activo = document.activeElement;
      // Solo si el foco estaba dentro: si no, quitarlo de la pantalla no mueve nada de sitio.
      if (ir && nodo?.contains(activo)) requestAnimationFrame(() => {
        const ahora = document.activeElement;
        // Quitado el componente, el foco que tenía dentro cae en el `body`: cualquier otro sitio lo eligió la persona.
        if (ahora === null || ahora === document.body) ir()?.focus();
      });
    };
  }, []);
  const alMontar = (cual: "cancelar" | "disparador") => (boton: HTMLButtonElement | null) => {
    if (!boton || focoPendiente.current !== cual) return;
    focoPendiente.current = null;
    boton.focus();
  };

  function abrir() {
    trasConfirmar.current = null;
    focoPendiente.current = destino("abrir") === "cancelar" ? "cancelar" : null;
    setAbierto(true);
  }

  function cancelar() {
    if (enCurso.current) return;
    focoPendiente.current = destino("cancelar") === "disparador" ? "disparador" : null;
    setError(null);
    setAbierto(false);
  }

  function ejecutar() {
    if (enCurso.current) return;
    enCurso.current = true;
    setError(null);
    startTransition(async () => {
      let resultado: string | null | void;
      try {
        resultado = await onConfirmar();
      } finally {
        enCurso.current = false;
      }
      // Con error la confirmación sigue abierta y el foco no salió del botón de confirmar.
      if (resultado) {
        setError(resultado);
        return;
      }
      focoPendiente.current = destino("exito") === "disparador" ? "disparador" : null;
      setAbierto(false);
      if (!focoTrasConfirmar) return;
      // Si sigue montado, lo llamará la limpieza al desmontarse; si ya no está, en el siguiente frame, con la fila nueva pintada.
      if (contenedor.current) trasConfirmar.current = focoTrasConfirmar;
      else requestAnimationFrame(() => (destino("exito") === "externo" ? focoTrasConfirmar()?.focus() : undefined));
    });
  }

  return (
    <div ref={contenedor} className="flex flex-col items-end gap-1">
      {/* `relative`: `popLayout` saca de flujo el bloque que sale y lo posiciona contra este contenedor. */}
      <div className="relative flex items-center justify-end">
        <MovimientoLocal><AnimatePresence mode="popLayout" initial={false}>
          {abierto ? (
            <Bloque key="confirmar" aria-busy={pendiente || undefined} className="flex flex-wrap items-center justify-end gap-1">
              <span id={idPregunta} className="mr-1 text-right text-etiqueta text-muted-foreground">{pregunta}</span>
              <button
                type="button"
                aria-disabled={pendiente || undefined}
                aria-describedby={error ? `${idPregunta} ${idError}` : idPregunta}
                onClick={ejecutar}
                className={cn(BOTON_DESTRUCTIVO, EN_ESPERA, "aria-disabled:hover:bg-destructive!")}
              >
                {pendiente ? <ArrowClockwiseIcon weight="bold" className="size-3.5 animate-spin" /> : <Icon className="size-3.5" />}
                {confirmar}
              </button>
              <button
                type="button"
                ref={alMontar("cancelar")}
                aria-disabled={pendiente || undefined}
                aria-describedby={idPregunta}
                onClick={cancelar}
                className={cn(ACCION_SECUNDARIA, EN_ESPERA, "aria-disabled:hover:bg-card!")}
              >
                {textoCancelar}
              </button>
            </Bloque>
          ) : (
            <Bloque key="accion">
              <button type="button" ref={alMontar("disparador")} onClick={abrir} className={ACCION_SECUNDARIA}>
                <Icon className="size-3.5" />
                {etiqueta}
              </button>
            </Bloque>
          )}
        </AnimatePresence></MovimientoLocal>
      </div>
      {/* Siempre montada: una región que aparece con el texto ya dentro no se anuncia en todos los lectores. */}
      <p id={idError} role="alert" className={cn("text-etiqueta text-destructive-texto", !error && "sr-only")}>
        {error}
      </p>
    </div>
  );
}
