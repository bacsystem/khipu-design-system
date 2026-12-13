"use client";

import { useInView, useReducedMotion } from "motion/react";
import { type ReactNode, type Ref, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  anuncioCharla,
  charlaCorre,
  esperaCharla,
  estadoInicialCharla,
  saltarCharla,
  siguienteCharla,
  textoCharla,
  tiemposCharla,
  type EstadoCharla,
  type TiemposCharla,
} from "@/lib/charla";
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

/** Los tres puntos de «pensando», desfasados `desfase` ms (`CHARLA.puntos`). Decorativos; quietos con `quietos`. */
function Puntos({ desfase, quietos }: { desfase: number; quietos: boolean }) {
  return (
    <span aria-hidden className="inline-flex items-center gap-1.5 align-middle">
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("size-2 rounded-full bg-current opacity-40", !quietos && "motion-safe:animate-pulse")} style={{ animationDelay: `${i * desfase}ms` }} />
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
  /** Cada vez que cambia salta a la frase siguiente (p. ej. al tocar a la mascota), la anuncia y da otra tanda de `vueltas`. */
  avance?: number;
  /** Cuánto esperar (ms) desde que la burbuja entra en pantalla hasta pensar la segunda frase. */
  retraso?: number;
  /**
   * Cuántas vueltas da sola a todas las frases antes de quedarse quieta en la frase con que empezó: la primera o, tras un
   * `avance`, aquella a la que saltó (por defecto 1). `Infinity` la deja en bucle: entonces la página debe ofrecer un
   * control que la detenga (`pausada`), por WCAG 2.2.2.
   */
  vueltas?: number;
  /** La detiene donde esté, con los puntos y el cursor quietos (p. ej. un botón «pausar»); al volver a `false` sigue. */
  pausada?: boolean;
  tiempos?: Partial<TiemposCharla>;
  className?: string;
};

/**
 * Burbuja que charla sola: piensa (nube con puntos y `icono`), escribe la frase letra a letra y la deja quieta un rato
 * antes de pensar la siguiente. Da `vueltas` vueltas (una, por defecto) y se queda quieta en la primera frase (o, tras un `avance`, en la que saltó).
 *
 * - **Solo corre mientras se ve:** se detiene fuera de pantalla, con la página oculta (otra pestaña) y con `pausada`, y
 *   sigue donde quedó al volver.
 * - **Sin JS o con «reducir movimiento»** se ve la primera frase, completa y quieta (es lo que renderiza el servidor);
 *   `avance` cambia a la siguiente, también completa.
 * - **Accesibilidad:** la región `aria-live="polite"` (`sr-only`) lleva siempre una frase entera: la primera y, después,
 *   la que se pidió con `avance`. La charla sola no la cambia, así el lector no oye una frase nueva cada pocos segundos ni
 *   letras sueltas o puntos. Lo visible está oculto al lector.
 * - La cadencia sale de `CHARLA` (`lib/movimiento.ts`); `tiempos` cambia la que haga falta (una clave en `undefined` no la pisa).
 */
export function BurbujaCharla(props: PropsCharla) {
  // Cambiar las frases reinicia la charla: el estado nunca apunta a una frase que ya no existe.
  return <Charla key={props.frases.join(SEPARADOR)} {...props} />;
}

const suscribirVisibilidad = (avisar: () => void) => {
  document.addEventListener("visibilitychange", avisar);
  return () => document.removeEventListener("visibilitychange", avisar);
};
const paginaVisible = () => document.visibilityState !== "hidden";

function Charla({ frases, icono, cola = "fin", avance, retraso = 0, vueltas = 1, pausada = false, tiempos, className }: PropsCharla) {
  const [lista] = useState(frases);
  const [estado, setEstado] = useState<EstadoCharla>(() => estadoInicialCharla(lista));
  const [avanceVisto, setAvanceVisto] = useState(avance);
  const ref = useRef<HTMLSpanElement>(null);
  const enPantalla = useInView(ref);
  const visible = useSyncExternalStore(suscribirVisibilidad, paginaVisible, alHidratar);
  const hidratado = useSyncExternalStore(sinSuscripcion, alHidratar, enServidor);
  const reducir = useReducedMotion();
  const animar = hidratado && !reducir && lista.length > 0;
  const { pensar, letra, pausa, puntos } = tiemposCharla(tiempos);

  // Un `avance` nuevo salta a la frase siguiente (estado derivado de la prop, sin efecto).
  if (avance !== avanceVisto) {
    setAvanceVisto(avance);
    setEstado((actual) => saltarCharla(lista, actual, animar));
  }

  // Al saltar, al cambiar de fase o al volver a verse se reprograma el paso siguiente; la primera espera suma `retraso`.
  const corre = charlaCorre(lista, estado, { animar, enPantalla, visible, pausada, vueltas });
  const arrancado = useRef(false);
  useEffect(() => {
    if (!corre) return;
    const espera = esperaCharla(estado, { pensar, letra, pausa, puntos }) + (arrancado.current ? 0 : retraso);
    // Se marca al cumplirse, no al programarse: si sale de pantalla (o Strict Mode desmonta el efecto) antes del primer
    // paso, la espera siguiente vuelve a sumar `retraso`.
    const temporizador = setTimeout(() => {
      arrancado.current = true;
      setEstado((actual) => siguienteCharla(lista, actual));
    }, espera);
    return () => clearTimeout(temporizador);
  }, [corre, estado, lista, pensar, letra, pausa, puntos, retraso]);

  return <VistaCharla ref={ref} frases={lista} estado={estado} icono={icono} cola={cola} puntos={puntos} pausada={pausada} className={className} />;
}

/**
 * Lo que pinta `BurbujaCharla` para un `EstadoCharla` (de `lib/charla`), sin tiempos: sirve para manejar la charla desde
 * fuera. Lo visible es `aria-hidden`; la región viva lleva `anuncioCharla`, siempre una frase entera. `puntos` es el desfase
 * de los tres puntos (ms) y `pausada` deja quietos los puntos y el cursor.
 */
export function VistaCharla({
  frases,
  estado,
  icono,
  cola = "fin",
  puntos = CHARLA.puntos,
  pausada = false,
  className,
  ref,
}: {
  frases: readonly string[];
  estado: EstadoCharla;
  icono?: ReactNode;
  cola?: ColaBurbuja;
  puntos?: number;
  pausada?: boolean;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
}) {
  const pensando = estado.fase === "pensando";
  const escribiendo = estado.fase === "escribiendo";
  return (
    <Burbuja pensando={pensando} cola={cola} className={className}>
      <span ref={ref} aria-hidden>
        {pensando ? (
          <>
            {icono}
            <Puntos desfase={puntos} quietos={pausada} />
          </>
        ) : (
          <>
            {textoCharla(frases, estado)}
            {escribiendo ? <span className={cn("ml-0.5 inline-block h-[1em] w-0.5 bg-current align-[-0.15em]", !pausada && "motion-safe:animate-caret-blink")} /> : null}
          </>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {anuncioCharla(frases, estado)}
      </span>
    </Burbuja>
  );
}
