"use client";

import { useState, type ReactNode } from "react";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";
import { Entrada } from "@/components/formularios/entrada";
import { GrupoEntrada } from "@/components/formularios/grupo-entrada";
import { useRechazoDecimal, type TextosAvisoDecimal } from "@/components/formularios/rechazo-decimal";
import { ajustarDecimal, analizarDecimal, esNormalizacionDelTexto, limpiarTextoDecimal, textoDeDecimal, type MotivoInvalidoDecimal } from "@/lib/decimal";
import { cn } from "@/lib/utils";

/**
 * Número que se teclea (cantidades, precios, descuentos, pesos, porcentajes). Guarda el **texto** mientras el campo
 * tiene el foco, así «12,», «1.» o un campo vacío sobreviven al re-render; acepta `,` o `.` como separador decimal
 * (reglas en `analizarDecimal` de `lib/decimal`), llama a `onCambio` con el número en cada cambio (`null` si está vacío),
 * lo acota a `max` (si lo teclado lo supera, reescribe el texto con el tope). **No adivina ni redondea**: lo ambiguo («1,234» con menos de 3 decimales, «1.234» en un entero),
 * un separador repetido sin grupos de 3 («1,5,5») y más decimales de los permitidos («1.234» con 2) dejan el campo inválido y `onCambio(null)` en el acto; el aviso propio, el borde rojo y `aria-invalid` llegan al salir del campo y el texto se conserva
 * (un padre que guarda `v ?? 0` no lo borra). `onInvalido` entrega el motivo y `mostrarAviso={false}` deja el mensaje a la app. Al salir normaliza el texto y acota a `min`. Si `valor` cambia desde
 * fuera (reinicio, recálculo) el campo lo refleja, también con el foco puesto. Mide h-control; cifras en `tabular-nums`.
 * Va dentro de `Campo` (el `id` enlaza la etiqueta). No admite negativos salvo con `min` menor que 0.
 */
export function EntradaDecimal({
  id,
  valor,
  onCambio,
  min,
  max,
  decimales = 2,
  sufijo,
  alinear = "derecha",
  disabled,
  invalido,
  describidoPor,
  textos,
  mostrarAviso = true,
  onInvalido,
  placeholder,
  name,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedby,
}: {
  id: string;
  valor: number | null;
  onCambio: (v: number | null) => void;
  /** Cota inferior; se aplica al salir del campo (no mientras se teclea). Con `min` < 0 se admiten negativos. */
  min?: number;
  /** Cota superior; se aplica en cada cambio. */
  max?: number;
  /** Decimales que se conservan (por defecto 2). `0` = solo enteros: el teclado es numérico y los decimales se truncan. */
  decimales?: number;
  /** Unidad o símbolo a la derecha: «%», «kg», «S/». */
  sufijo?: ReactNode;
  alinear?: "izquierda" | "derecha";
  disabled?: boolean;
  invalido?: boolean;
  /** Ids (separados por espacio) de lo que describe el campo; se suman a `aria-describedby` y a los del `Campo` con el mismo `id`. */
  describidoPor?: string;
  /** Avisos de lo ambiguo (`ambiguo`) y de los decimales de más (`decimales`); por defecto en castellano, para traducirlos. */
  textos?: Partial<TextosAvisoDecimal>;
  /** `false` no pinta el aviso propio (ni lo suma a `aria-describedby`): la app lo muestra, por ejemplo con `onInvalido` en el `error` de su `Campo`. */
  mostrarAviso?: boolean;
  /** El motivo por el que lo tecleado no se puede leer, o `null` cuando ya se puede; se avisa en el acto, aunque el aviso propio espere a que se salga del campo. */
  onInvalido?: (motivo: MotivoInvalidoDecimal | null) => void;
  placeholder?: string;
  name?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor: unirIds(describidoPor, ariaDescribedby) });
  const [r, conectarInput] = useRechazoDecimal({ id, valor, invalidoCampo: a.invalido, describidoPor: a["aria-describedby"], textos, mostrarAviso, onInvalido });
  const idSufijo = `${id}-sufijo`;
  const negativo = min !== undefined && min < 0;
  const [texto, setTexto] = useState(textoDeDecimal(valor));
  const [editando, setEditando] = useState(false);
  // Último valor que este campo comunicó: si `valor` es otro, vino de fuera y el texto se rehace.
  const [comunicado, setComunicado] = useState(valor);
  if (editando && valor !== comunicado) {
    setComunicado(valor);
    // Si es solo la normalización de lo escrito (el padre guarda `v ?? 0`, redondea o acota) el texto no se pisa.
    if (!esNormalizacionDelTexto(texto, valor, { decimales, max })) setTexto(textoDeDecimal(valor));
  }
  const mostrado = r.textoRechazado ?? (editando ? texto : textoDeDecimal(valor));

  const confirmar = (v: number | null) => {
    setComunicado(v);
    onCambio(v);
  };

  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <GrupoEntrada
        // El sufijo ocupa al menos 40 px desde el borde (crece si es largo); el campo lo referencia como descripción.
        sufijo={sufijo != null ? <span id={idSufijo} className="-me-px flex min-w-7.25 justify-end text-etiqueta">{sufijo}</span> : undefined}
      >
        <Entrada
          id={id}
          ref={conectarInput}
          onKeyDown={(e) => {
            // Enter envía el `<form>` sin salir del campo: el aviso llega igual (y la validación nativa lo bloquea).
            if (e.key === "Enter") r.alSalir();
          }}
          name={name}
          type="text"
          inputMode={decimales === 0 ? "numeric" : "decimal"}
          autoComplete="off"
          value={mostrado}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={ariaLabel}
          invalido={r.marcado}
          aria-describedby={unirIds(r.ariaDescribedby, sufijo != null ? idSufijo : undefined)}
          onFocus={() => {
            setTexto(textoDeDecimal(valor));
            setComunicado(valor);
            setEditando(true);
          }}
          onChange={(e) => {
            const crudo = limpiarTextoDecimal(e.target.value, negativo);
            const { valor: leido, invalido: motivo } = analizarDecimal(crudo, { decimales, permitirNegativo: negativo });
            const n = leido === null ? null : ajustarDecimal(leido, decimales, max);
            // Si lo tecleado supera un `max` no negativo, el texto se reescribe con el tope (lo que se ve es lo que se envía).
            setTexto(leido !== null && max !== undefined && max >= 0 && leido > max ? textoDeDecimal(n) : crudo);
            r.registrar(crudo, motivo);
            confirmar(n);
          }}
          onBlur={() => {
            setEditando(false);
            r.alSalir();
            if (valor !== null && min !== undefined && valor < min) confirmar(min);
          }}
          className={cn("tabular-nums", alinear === "derecha" ? "text-right" : "text-left", sufijo != null && "pe-0")}
        />
      </GrupoEntrada>
      {r.aviso ? (
        <p id={r.idAviso} role="alert" className="text-control text-destructive">
          {r.aviso}
        </p>
      ) : null}
    </div>
  );
}
