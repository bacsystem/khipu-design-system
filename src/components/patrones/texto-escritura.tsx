"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { esperaEscritura, estadoInicialEscritura, siguienteEscritura, textoEscritura, type TiemposEscritura } from "@/lib/escritura";
import { ESCRITURA } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

const SEPARADOR = "\u001f";
/** Cursor sin forma propia: vive en el cliente tras hidratar, así que el HTML del servidor nunca lo trae. */
const sinSuscripcion = () => () => {};
const alHidratar = () => true;
const enServidor = () => false;

/**
 * Palabras que se escriben y se borran una tras otra, en bucle, como alguien tecleando. Va dentro de una frase:
 * «Prepara tu ascenso de <TextoEscritura palabras={["oficial", "técnico", "suboficial"]} />».
 *
 * - **Sin JS o con «reducir movimiento»** se ve la última palabra, completa y sin cursor. El servidor renderiza esa
 *   misma palabra, así que la hidratación no cambia nada. Pon al final la que debe quedar fija; también es la que se
 *   sostiene más tiempo (`pausaFinal`) cuando la animación corre.
 * - **No mueve el texto de alrededor:** reserva el ancho de la más ancha (cada palabra, invisible y apilada en la
 *   misma celda; el texto está en un atributo, no en el DOM). `className` va en esa caja: ponle ahí el fondo o el color.
 * - **Es decorativo (`aria-hidden`)**: el lector de pantalla no oye letras sueltas. Quien lo usa dentro de una frase
 *   debe dar el texto completo y estable aparte (un `sr-only`) y ocultar al lector la frase visible.
 * - El cursor es `bg-current` (hereda el color del texto) y parpadea con `animate-caret-blink` de `tw-animate-css`.
 * - La cadencia sale de `ESCRITURA` (`lib/movimiento.ts`); `tiempos` cambia la que haga falta. `palabras` puede ser un
 *   literal nuevo en cada render: solo reinicia la animación si cambia su contenido.
 */
export function TextoEscritura({ palabras, tiempos, className }: { palabras: readonly string[]; tiempos?: Partial<TiemposEscritura>; className?: string }) {
  // Cambiar el contenido remonta el escritor: el estado nunca apunta a una palabra que ya no existe.
  return <Escritor key={palabras.join(SEPARADOR)} palabras={palabras} tiempos={tiempos} className={className} />;
}

function Escritor({ palabras, tiempos, className }: { palabras: readonly string[]; tiempos?: Partial<TiemposEscritura>; className?: string }) {
  // Copia fija: el efecto no se reinicia aunque quien llama pase un arreglo nuevo en cada render.
  const [lista] = useState(palabras);
  const [estado, setEstado] = useState(() => estadoInicialEscritura(lista));
  const hidratado = useSyncExternalStore(sinSuscripcion, alHidratar, enServidor);
  const reducir = useReducedMotion();
  const animar = hidratado && !reducir && lista.length > 1;
  const { teclear, borrar, pausa, pausaFinal } = { ...ESCRITURA, ...tiempos };

  useEffect(() => {
    if (!animar) return;
    const tiemposActivos = { teclear, borrar, pausa, pausaFinal };
    let actual = estadoInicialEscritura(lista);
    let temporizador: ReturnType<typeof setTimeout>;
    const avanzar = () => {
      actual = siguienteEscritura(lista, actual);
      setEstado(actual);
      temporizador = setTimeout(avanzar, esperaEscritura(lista, actual, tiemposActivos));
    };
    temporizador = setTimeout(avanzar, esperaEscritura(lista, actual, tiemposActivos));
    return () => clearTimeout(temporizador);
  }, [animar, lista, teclear, borrar, pausa, pausaFinal]);

  return (
    <span data-slot="texto-escritura" aria-hidden className={cn("inline-grid text-left whitespace-nowrap", className)}>
      {lista.map((palabra, i) => (
        <span key={i} data-texto={palabra} className="invisible col-start-1 row-start-1 after:content-[attr(data-texto)]" />
      ))}
      <span className="relative col-start-1 row-start-1 justify-self-start">
        {/* Un espacio de ancho cero: con la palabra vacía la línea conserva su alto. */}
        {textoEscritura(lista, estado) || "​"}
        {animar ? <span className="absolute inset-y-[0.12em] left-full ml-[0.06em] w-[0.08em] bg-current motion-safe:animate-caret-blink" /> : null}
      </span>
    </span>
  );
}
