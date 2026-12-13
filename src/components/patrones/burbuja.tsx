"use client";

import { useInView, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { esperaCharla, estadoInicialCharla, saltarCharla, siguienteCharla, textoCharla, type EstadoCharla, type TiemposCharla } from "@/lib/charla";
import { CHARLA } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

/** Lado de la cola: `inicio` abajo a la izquierda (la burbuja habla hacia la izquierda), `fin` abajo a la derecha. */
export type ColaBurbuja = "inicio" | "fin";

const SEPARADOR = "\u001f";
const sinSuscripcion = () => () => {};
const alHidratar = () => true;
const enServidor = () => false;

const BASE = "relative inline-block max-w-full bg-card text-titulo font-bold text-card-foreground shadow-elevada ring-1 ring-border transition-[border-radius,padding] duration-(--duracion-media) ease-salida";
/** Diálogo: esquinas redondeadas y la de la cola casi recta, que apunta a quien habla. */
const DIALOGO: Record<ColaBurbuja, string> = { inicio: "rounded-2xl rounded-bl-sm px-4 py-3", fin: "rounded-2xl rounded-br-sm px-4 py-3" };
const PENSAMIENTO = "rounded-full px-5 py-3";
/** Las dos burbujitas del pensamiento, de la grande a la chica, hacia el lado de la cola. */
const NUBES: Record<ColaBurbuja, [string, string]> = {
  inicio: ["-bottom-3.5 -left-1 size-3.5", "-bottom-6 -left-3.5 size-2"],
  fin: ["-bottom-3.5 -right-1 size-3.5", "-bottom-6 -right-3.5 size-2"],
};

/**
 * Burbuja de diálogo o de pensamiento (cómics, mascotas, ilustraciones). `pensando` la vuelve nube redonda con dos
 * burbujitas; si no, es un globo de diálogo con la esquina de `cola` casi recta. Solo presenta: el texto va en `children`.
 * Para frases que se piensan y se escriben solas, usa `BurbujaCharla`.
 */
export function Burbuja({ children, pensando = false, cola = "fin", className }: { children: ReactNode; pensando?: boolean; cola?: ColaBurbuja; className?: string }) {
  return (
    <span data-slot="burbuja" data-pensando={pensando || undefined} className={cn(BASE, pensando ? PENSAMIENTO : DIALOGO[cola], className)}>
      {children}
      {pensando
        ? NUBES[cola].map((posicion) => <span key={posicion} aria-hidden className={cn("absolute rounded-full bg-card shadow-elevada ring-1 ring-border", posicion)} />)
        : null}
    </span>
  );
}

/** Los tres puntos de «pensando», desfasados `CHARLA.puntos`. Decorativos. */
function Puntos() {
  return (
    <span aria-hidden className="inline-flex items-center gap-1.5 align-middle">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-2 rounded-full bg-current opacity-40 motion-safe:animate-pulse" style={{ animationDelay: `${i * CHARLA.puntos}ms` }} />
      ))}
    </span>
  );
}

type PropsCharla = {
  /** Las frases, en orden. La primera es la que se ve sin JavaScript, con «reducir movimiento» y en el servidor. */
  frases: readonly string[];
  /** Se muestra mientras piensa, antes de los puntos (p. ej. un foco). Decorativo. */
  icono?: ReactNode;
  cola?: ColaBurbuja;
  /** Cada vez que cambia salta a la frase siguiente (p. ej. al tocar a la mascota). */
  avance?: number;
  /** Cuánto esperar (ms) desde que la burbuja entra en pantalla hasta pensar la segunda frase. */
  retraso?: number;
  tiempos?: Partial<TiemposCharla>;
  className?: string;
};

/**
 * Burbuja que charla sola: piensa (nube con puntos y `icono`), escribe la frase letra a letra y la deja quieta un rato
 * antes de pensar la siguiente, en bucle. Empieza recién cuando entra en pantalla.
 *
 * - **Sin JS o con «reducir movimiento»** se ve la primera frase, completa y quieta (es lo que renderiza el servidor);
 *   `avance` cambia a la siguiente, también completa.
 * - **Accesibilidad:** la región es `aria-live="polite"` y solo lleva la frase completa (`sr-only`): el lector no oye
 *   letras sueltas ni los puntos. Lo visible está oculto al lector.
 * - La cadencia sale de `CHARLA` (`lib/movimiento.ts`); `tiempos` cambia la que haga falta.
 */
export function BurbujaCharla(props: PropsCharla) {
  // Cambiar las frases reinicia la charla: el estado nunca apunta a una frase que ya no existe.
  return <Charla key={props.frases.join(SEPARADOR)} {...props} />;
}

function Charla({ frases, icono, cola = "fin", avance, retraso = 0, tiempos, className }: PropsCharla) {
  const [lista] = useState(frases);
  const [estado, setEstado] = useState<EstadoCharla>(() => estadoInicialCharla(lista));
  const [avanceVisto, setAvanceVisto] = useState(avance);
  const ref = useRef<HTMLSpanElement>(null);
  const enPantalla = useInView(ref, { once: true });
  const hidratado = useSyncExternalStore(sinSuscripcion, alHidratar, enServidor);
  const reducir = useReducedMotion();
  const animar = hidratado && !reducir && lista.length > 0;
  const { pensar, letra, pausa, puntos } = { ...CHARLA, ...tiempos };

  // Un `avance` nuevo salta a la frase siguiente (estado derivado de la prop, sin efecto).
  if (avance !== avanceVisto) {
    setAvanceVisto(avance);
    setEstado((actual) => saltarCharla(lista, actual, animar));
  }

  // Al saltar o al cambiar de fase se reprograma el paso siguiente; la primera espera suma `retraso`.
  const arrancado = useRef(false);
  useEffect(() => {
    if (!animar || !enPantalla) return;
    const espera = esperaCharla(estado, { pensar, letra, pausa, puntos }) + (arrancado.current ? 0 : retraso);
    arrancado.current = true;
    const temporizador = setTimeout(() => setEstado((actual) => siguienteCharla(lista, actual)), espera);
    return () => clearTimeout(temporizador);
  }, [animar, enPantalla, estado, lista, pensar, letra, pausa, puntos, retraso]);

  const pensando = estado.fase === "pensando";
  const escribiendo = estado.fase === "escribiendo";
  return (
    <Burbuja pensando={pensando} cola={cola} className={className}>
      <span ref={ref} aria-hidden>
        {pensando ? (
          <>
            {icono}
            <Puntos />
          </>
        ) : (
          <>
            {textoCharla(lista, estado)}
            {escribiendo ? <span className="ml-0.5 inline-block h-[1em] w-0.5 bg-current align-[-0.15em] motion-safe:animate-caret-blink" /> : null}
          </>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {estado.fase === "quieta" ? lista[estado.frase] : null}
      </span>
    </Burbuja>
  );
}
