"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { acotarDecimales, esNormalizacionDelTexto, interpretarEntrada, moverValor, textoDeDecimal } from "@/lib/decimal";
import { cn } from "@/lib/utils";

// Las dos variantes miden h-control (altura única de control); `variante` se conserva por compatibilidad.
const TAMANOS = {
  filtro: { grupo: "h-control", boton: "size-control" },
  campo: { grupo: "h-control", boton: "size-control" },
} as const;

/**
 * Cantidad numérica con +/− (ítems de una línea, plazos en días, cupos). El valor se escribe directo o se pisa
 * con las flechas (los botones o ↑/↓ en el campo); `min`/`max` deshabilitan el botón correspondiente al llegar al límite.
 * Acepta `,` o `.` como decimal con las mismas reglas que `EntradaDecimal` («1,5» = 1.5; «1.180,50» = 1180.5), conserva hasta `decimales` decimales
 * (10 por defecto, lo que SUNAT admite en una cantidad) y muestra el valor completo, sin cortarlo ni rellenarlo: lo que se ve es lo que `onCambio` entrega.
 * Mide h-control como cualquier otro control; `variante` ya no cambia la altura.
 */
export function StepperNumerico({
  id,
  valor,
  onCambio,
  min,
  max,
  paso = 1,
  decimales = 10,
  disabled,
  variante = "campo",
  etiquetaDisminuir = "Disminuir",
  etiquetaAumentar = "Aumentar",
  className,
}: {
  id?: string;
  valor: number | null;
  onCambio: (v: number | null) => void;
  min?: number;
  max?: number;
  /**
   * Cuánto suman o restan las flechas ±. `"any"` (o cualquier cosa que no sea un número) vale 1: se conserva por compatibilidad, cuando el campo era un `<input type="number">` y con
   * un paso entero un valor como 2.5 bloqueaba el envío del formulario; ahora el campo es de texto y no valida el paso.
   */
  paso?: number | "any";
  /** Decimales que se conservan (por defecto 10; `0` = enteros). Lo tecleado de más se redondea. */
  decimales?: number;
  disabled?: boolean;
  variante?: "filtro" | "campo";
  /** Nombres de los botones − y + para el lector de pantalla, para traducirlos (por defecto «Disminuir» y «Aumentar»). */
  etiquetaDisminuir?: string;
  etiquetaAumentar?: string;
  className?: string;
}) {
  const t = TAMANOS[variante];
  const dec = acotarDecimales(decimales);
  const sumando = typeof paso === "number" && paso > 0 ? paso : 1;
  const [texto, setTexto] = useState(textoDeDecimal(valor));
  const [editando, setEditando] = useState(false);
  // Último valor que este campo comunicó: si `valor` es otro, vino de fuera y el texto se rehace.
  const [comunicado, setComunicado] = useState(valor);
  if (editando && valor !== comunicado) {
    setComunicado(valor);
    if (!esNormalizacionDelTexto(texto, valor, { decimales: dec, max })) setTexto(textoDeDecimal(valor));
  }
  const mostrado = editando ? texto : textoDeDecimal(valor);

  const confirmar = (v: number | null) => {
    setComunicado(v);
    onCambio(v);
  };
  const mover = (direccion: 1 | -1) => {
    const siguiente = moverValor(valor, direccion, { paso: sumando, min, max, decimales: dec });
    setTexto(textoDeDecimal(siguiente));
    confirmar(siguiente);
  };
  const alMinimo = valor !== null && min !== undefined && valor <= min;
  const alMaximo = valor !== null && max !== undefined && valor >= max;

  return (
    <div className={cn("inline-flex w-fit items-stretch overflow-hidden rounded-full border border-input bg-card focus-within:border-acento-texto focus-within:ring-3 focus-within:ring-acento/55 dark:focus-within:border-acento dark:focus-within:ring-acento/25", t.grupo, className)}>
      <button
        type="button"
        aria-label={etiquetaDisminuir}
        disabled={disabled || alMinimo}
        tabIndex={-1}
        onClick={() => mover(-1)}
        className={cn(
          "flex shrink-0 items-center justify-center text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:bg-secondary disabled:pointer-events-none disabled:opacity-40",
          t.boton,
        )}
      >
        <MinusIcon weight="bold" className="size-3.5" />
      </button>
      <input
        id={id}
        type="text"
        role="spinbutton"
        inputMode={dec === 0 ? "numeric" : "decimal"}
        autoComplete="off"
        aria-valuenow={valor ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        value={mostrado}
        disabled={disabled}
        onFocus={() => {
          setTexto(textoDeDecimal(valor));
          setComunicado(valor);
          setEditando(true);
        }}
        onChange={(e) => {
          const { texto: nuevo, valor: n } = interpretarEntrada(e.target.value, { decimales: dec, max });
          setTexto(nuevo);
          confirmar(n);
        }}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          mover(e.key === "ArrowUp" ? 1 : -1);
        }}
        onBlur={() => {
          setEditando(false);
          if (valor !== null && min !== undefined && valor < min) confirmar(min);
        }}
        className="min-w-12 max-w-40 field-sizing-content bg-transparent text-center text-campo md:text-control font-semibold text-foreground tabular-nums outline-none disabled:cursor-not-allowed disabled:opacity-60"
      />
      <button
        type="button"
        aria-label={etiquetaAumentar}
        disabled={disabled || alMaximo}
        tabIndex={-1}
        onClick={() => mover(1)}
        className={cn(
          "flex shrink-0 items-center justify-center text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:bg-secondary disabled:pointer-events-none disabled:opacity-40",
          t.boton,
        )}
      >
        <PlusIcon weight="bold" className="size-3.5" />
      </button>
    </div>
  );
}
