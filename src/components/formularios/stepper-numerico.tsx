"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { useAtributosCampo } from "@/components/formularios/campo-contexto";
import { acotarDecimales, admiteNegativos, ajustarDecimal, cambioAlSalir, enfocaAlPulsar, esNormalizacionDelTexto, interpretarEntrada, moverValor, pasoConModificadores, textoConDecimales, valorFinito } from "@/lib/decimal";
import { FOCO_FORZADO_VISIBLE } from "@/lib/estilos";
import { cn } from "@/lib/utils";

// Las dos variantes miden h-control (altura única de control); `variante` se conserva por compatibilidad.
const TAMANOS = {
  filtro: { grupo: "h-control", boton: "size-control" },
  campo: { grupo: "h-control", boton: "size-control" },
} as const;

/**
 * Cantidad numérica con +/− (ítems de una línea, plazos en días, cupos). El valor se escribe directo o se pisa con las flechas: los botones, o en el campo ↑/↓ (Mayús ×10, Alt ÷10) e
 * Inicio/Fin (llevan a `min`/`max`); `min`/`max` deshabilitan el botón correspondiente al llegar al límite. Tras pulsar un botón el foco queda en el campo.
 * Acepta `,` o `.` como decimal con las mismas reglas que `EntradaDecimal` («1,5» = 1.5; «1.180,50» = 1180.5; con `decimales >= 3` una coma seguida de 3 dígitos es decimal, «1,500» = 1.5),
 * conserva hasta `decimales` decimales (10 por defecto, lo que SUNAT admite en una cantidad; para conteos enteros —días, cupos— usa `decimales={0}`) y muestra el valor completo, sin cortarlo
 * ni rellenarlo y sin separador de miles: lo que se ve es lo que `onCambio` entrega. Un `number` guarda unas 15 a 17 cifras significativas: con más no cabe.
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
  invalido,
  describidoPor,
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
  /** Marca el campo con error y lo une a su mensaje; dentro de un `Campo` con el mismo `id` se enlazan solos. */
  invalido?: boolean;
  describidoPor?: string;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const t = TAMANOS[variante];
  const dec = acotarDecimales(decimales, 10);
  const sumando = typeof paso === "number" && Number.isFinite(paso) && paso > 0 ? paso : 1;
  const actual = valorFinito(valor);
  const negativo = admiteNegativos(min);
  // Lo que se ve, `aria-valuenow`, `aria-valuetext` y las flechas siguen la misma regla: el valor ya ajustado a `decimales` (con 0, 2.7 es 2: se trunca, como en `ajustarDecimal`).
  const texto = (v: number | null) => textoConDecimales(v === null ? null : ajustarDecimal(v, dec), { minimos: 0, maximos: dec });
  const campo = useRef<HTMLInputElement>(null);
  const puntero = useRef<string | undefined>(undefined);
  const [escrito, setEscrito] = useState(texto(actual));
  const [editando, setEditando] = useState(false);
  // Último valor que este campo comunicó: si `valor` es otro, vino de fuera y el texto se rehace.
  const [comunicado, setComunicado] = useState(actual);
  if (editando && actual !== comunicado) {
    setComunicado(actual);
    if (!esNormalizacionDelTexto(escrito, actual, { decimales: dec, max })) setEscrito(texto(actual));
  }
  const mostrado = editando ? escrito : texto(actual);

  const confirmar = (v: number | null) => {
    setComunicado(v);
    onCambio(v);
  };
  const ir = (siguiente: number) => {
    setEscrito(texto(siguiente));
    confirmar(siguiente);
  };
  const mover = (direccion: 1 | -1, p = sumando) => ir(moverValor(actual, direccion, { paso: p, min, max, decimales: dec }));
  const alMinimo = actual !== null && min !== undefined && actual <= min;
  const alMaximo = actual !== null && max !== undefined && actual >= max;
  // Un clic en ± no le quita el foco al campo (`onMouseDown`) y, si no lo tenía, se lo da: así ↑/↓ siguen respondiendo tras usar los botones. Con el dedo o un lápiz no: abriría el teclado en cada toque.
  const pulsar = (direccion: 1 | -1) => {
    if (enfocaAlPulsar(puntero.current)) campo.current?.focus();
    mover(direccion);
  };

  return (
    <div className={cn("inline-flex w-fit items-stretch overflow-hidden rounded-full border border-input bg-card focus-within:border-acento-texto focus-within:ring-3 focus-within:ring-acento/55 dark:focus-within:border-acento dark:focus-within:ring-acento/25 forced-colors:has-[input:focus]:outline-2 forced-colors:has-[input:focus]:outline-solid", "has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/15 dark:focus-within:has-aria-invalid:border-destructive dark:focus-within:has-aria-invalid:ring-destructive/15 has-[[aria-invalid=true]:focus-visible]:outline-2 has-[[aria-invalid=true]:focus-visible]:outline-solid has-[[aria-invalid=true]:focus-visible]:outline-offset-2 has-[[aria-invalid=true]:focus-visible]:outline-ring", t.grupo, className)}>
      <button
        type="button"
        aria-label={etiquetaDisminuir}
        aria-controls={id}
        disabled={disabled || alMinimo}
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          puntero.current = e.pointerType;
        }}
        onClick={() => pulsar(-1)}
        className={cn(
          "flex shrink-0 items-center justify-center text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:bg-secondary disabled:pointer-events-none disabled:opacity-40",
          FOCO_FORZADO_VISIBLE,
          "forced-colors:focus-visible:-outline-offset-2",
          t.boton,
        )}
      >
        <MinusIcon weight="bold" className="size-3.5" />
      </button>
      <input
        ref={campo}
        id={id}
        type="text"
        role="spinbutton"
        aria-invalid={a["aria-invalid"]}
        aria-describedby={a["aria-describedby"]}
        inputMode={dec === 0 ? "numeric" : "decimal"}
        autoComplete="off"
        aria-valuenow={actual === null ? undefined : ajustarDecimal(actual, dec)}
        aria-valuetext={actual === null ? undefined : texto(actual)}
        aria-valuemin={min}
        aria-valuemax={max}
        // El ancho sigue al texto sin depender de una propiedad CSS que no todos los navegadores tienen: `size` son caracteres.
        size={Math.max(3, mostrado.length)}
        value={mostrado}
        disabled={disabled}
        onFocus={() => {
          setEscrito(texto(actual));
          setComunicado(actual);
          setEditando(true);
        }}
        onChange={(e) => {
          const { texto: nuevo, valor: n } = interpretarEntrada(e.target.value, { decimales: dec, max, negativo });
          setEscrito(nuevo);
          confirmar(n);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            mover(e.key === "ArrowUp" ? 1 : -1, pasoConModificadores(sumando, { shift: e.shiftKey, alt: e.altKey }));
          } else if (e.key === "Home" && min !== undefined) {
            e.preventDefault();
            ir(min);
          } else if (e.key === "End" && max !== undefined) {
            e.preventDefault();
            ir(max);
          }
        }}
        onBlur={() => {
          setEditando(false);
          const cambio = cambioAlSalir(actual, min);
          if (cambio !== undefined) confirmar(cambio);
        }}
        className="min-w-12 max-w-40 bg-transparent text-center text-campo md:text-control font-semibold text-foreground tabular-nums outline-none disabled:cursor-not-allowed disabled:opacity-60"
      />
      <button
        type="button"
        aria-label={etiquetaAumentar}
        aria-controls={id}
        disabled={disabled || alMaximo}
        tabIndex={-1}
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          puntero.current = e.pointerType;
        }}
        onClick={() => pulsar(1)}
        className={cn(
          "flex shrink-0 items-center justify-center text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:bg-secondary disabled:pointer-events-none disabled:opacity-40",
          FOCO_FORZADO_VISIBLE,
          "forced-colors:focus-visible:-outline-offset-2",
          t.boton,
        )}
      >
        <PlusIcon weight="bold" className="size-3.5" />
      </button>
    </div>
  );
}
