"use client";

import { animate, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { CURVA_SALIDA, DURACION, textoContador, type OpcionesContador } from "@/lib/movimiento";

/**
 * Número que cuenta desde 0 hasta `valor` al montarse y, cuando `valor` cambia, desde el último número mostrado hasta el nuevo. El HTML del
 * servidor ya trae el valor final (sin desajuste de hidratación) y con «reducir movimiento» no cuenta: se ve el valor nuevo. Props
 * serializables: se usa también desde un Server Component, como hijo de `Metrica` o como `valor` de `Kpi`. El lector de pantalla oye solo el
 * valor final.
 */
export function NumeroAnimado({ valor, decimales, prefijo, sufijo, className }: { valor: number; className?: string } & OpcionesContador) {
  const ref = useRef<HTMLSpanElement>(null);
  const mostrado = useRef(0);
  const reducir = useReducedMotion();
  const final = textoContador(valor, { decimales, prefijo, sufijo });

  // Antes de pintar: React ya ha escrito el valor nuevo en el texto, y se vería un fotograma antes de volver al de partida.
  useLayoutEffect(() => {
    const nodo = ref.current;
    if (!nodo) return;
    const formato = (v: number) => textoContador(v, { decimales, prefijo, sufijo });
    const pintar = (v: number) => {
      mostrado.current = v;
      nodo.textContent = formato(v);
    };
    const anterior = Number.isFinite(mostrado.current) ? mostrado.current : 0;
    const desde = reducir || !Number.isFinite(valor) ? valor : anterior;
    pintar(desde);
    if (Object.is(desde, valor)) return;
    const control = animate(desde, valor, { duration: DURACION.contador, ease: CURVA_SALIDA, onUpdate: pintar });
    return () => {
      control.stop();
      // React no repinta un texto que cree igual: si se corta a mitad de cuenta, se deja el valor final a mano.
      nodo.textContent = formato(valor);
    };
  }, [valor, decimales, prefijo, sufijo, reducir]);

  return (
    <span className={className}>
      <span className="sr-only">{final}</span>
      <span ref={ref} aria-hidden className="tabular-nums">
        {final}
      </span>
    </span>
  );
}
