"use client";

import { useState } from "react";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";
import { acotarDecimales, analizarDecimal, limpiarTextoDecimal, textoConDecimales, valorFinito, type MotivoInvalidoDecimal } from "@/lib/decimal";
import { CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const SIMBOLOS: Record<string, string> = { PEN: "S/", USD: "$", EUR: "€" };

/** Avisos de `EntradaMonto` cuando lo tecleado no se puede leer sin adivinar; cada uno se puede traducir. */
export type TextosEntradaMonto = { ambiguo: string; decimales: string; negativo: string };

const TEXTOS_ES: TextosEntradaMonto = {
  ambiguo: "Ese importe admite dos lecturas. Usa solo el separador decimal (12,50) o escribe también los decimales (1.234,50).",
  decimales: "Tiene más decimales de los permitidos.",
  negativo: "No se admiten importes negativos.",
};

/**
 * Importe con moneda: prefijo con el símbolo, selector de moneda a la derecha y formato `1,234.50` al salir del campo.
 * `valor` es número (o null si está vacío o es inválido). Al teclear acepta `,` o `.` como decimal («12,5» = 12.5; «1.234,56» = 1234.56, reglas en `analizarDecimal` de `lib/decimal`) y hasta `decimales`
 * decimales (2 por defecto: un importe; un precio unitario admite hasta 10). **Nunca adivina ni redondea**: lo ambiguo («1,234», «2,500», «1,5,5»), lo que trae más decimales de los permitidos («1.234» con 2) y un
 * negativo sin `permitirNegativo` («-50») dejan el campo inválido (borde rojo, `aria-invalid`, aviso propio de `textos`), `onCambio(null)` y el texto tecleado a la vista para que se corrija.
 * Con `permitirNegativo`, «-50» vale -50. Lee el `Campo` que lo envuelve (`invalido`, `describidoPor`) como el resto de controles; su aviso propio lleva el id `<id>-aviso` y se suma al `aria-describedby`.
 * Sin foco se ve siempre con al menos `decimalesMinimos` decimales (2 por defecto) y sin cortar los que tenga de más (con `decimales={10}`: 118 → «118.00», 118.5 → «118.50»,
 * 100.123456 → «100.123456»); con foco, el mismo número con los mismos ceros pero sin separador de miles, para editarlo. Lo que se ve es lo que `onCambio` entrega.
 * Para otras cantidades usa `EntradaDecimal`.
 */
export function EntradaMonto({
  id,
  valor,
  onCambio,
  moneda = "PEN",
  monedas = ["PEN", "USD"],
  onMoneda,
  etiquetaMoneda = "Moneda",
  decimales = 2,
  decimalesMinimos = 2,
  permitirNegativo = false,
  invalido,
  describidoPor,
  textos,
  disabled,
  className,
}: {
  id: string;
  valor: number | null;
  onCambio: (v: number | null) => void;
  moneda?: string;
  monedas?: string[];
  onMoneda?: (m: string) => void;
  /** El nombre accesible del selector de moneda; por defecto «Moneda». */
  etiquetaMoneda?: string;
  /** Decimales que se conservan (por defecto 2; hasta 10, lo que SUNAT admite en un precio unitario). Lo tecleado de más es inválido (no se redondea). */
  decimales?: number;
  /** Decimales que se muestran como mínimo, rellenando con ceros (por defecto 2): `118` se ve «118.00». Nunca más que `decimales`. */
  decimalesMinimos?: number;
  /** Admite importes negativos («-50» vale -50, «-0» vale 0). Sin ella, un `-` deja el campo inválido y `onCambio` recibe `null`. */
  permitirNegativo?: boolean;
  /** Marca el campo con error (`aria-invalid`, borde rojo) y lo une a su mensaje; dentro de un `Campo` con el mismo `id` se enlaza solo. El estado inválido propio del campo se suma a este. */
  invalido?: boolean;
  /** Ids (separados por espacio) de lo que describe el campo; se suman a los del `Campo` y al aviso propio. */
  describidoPor?: string;
  /** Avisos de lo ambiguo, de los decimales de más y del negativo; por defecto en castellano, para traducirlos. */
  textos?: Partial<TextosEntradaMonto>;
  /** Las dos variantes miden h-control (altura única de control); se conserva por compatibilidad. Igual que StepperNumerico. */
  variante?: "filtro" | "campo";
  disabled?: boolean;
  className?: string;
}) {
  const maximos = acotarDecimales(decimales);
  const minimos = Math.min(acotarDecimales(decimalesMinimos), maximos);
  const actual = valorFinito(valor);
  const conMiles = textoConDecimales(actual, { minimos, maximos, miles: true });
  const [texto, setTexto] = useState(conMiles);
  const [editando, setEditando] = useState(false);
  // Lo tecleado que no se pudo leer: se conserva a la vista (también al salir) hasta que se corrija o el padre ponga un valor.
  const [rechazado, setRechazado] = useState<{ texto: string; motivo: MotivoInvalidoDecimal } | null>(null);
  if (rechazado && actual !== null) setRechazado(null);
  const aviso = rechazado ? { ...TEXTOS_ES, ...textos }[rechazado.motivo] : null;
  const idAviso = `${id}-aviso`;
  const a = useAtributosCampo({ id, invalido, describidoPor: unirIds(describidoPor, aviso ? idAviso : undefined) });
  const marcado = a.invalido || rechazado !== null;
  const mostrado = rechazado ? rechazado.texto : editando ? texto : conMiles;

  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 font-mono text-control text-muted-foreground">{SIMBOLOS[moneda] ?? moneda}</span>
        <input
          id={id}
          inputMode="decimal"
          value={mostrado}
          disabled={disabled}
          aria-invalid={marcado || undefined}
          aria-describedby={a["aria-describedby"]}
          onFocus={() => {
            setTexto(textoConDecimales(actual, { minimos, maximos }));
            setEditando(true);
          }}
          onChange={(e) => {
            // Es dinero: no se adivina. Lo ambiguo, lo que trae decimales de más y un negativo sin `permitirNegativo` se rechazan con `null` y el texto se queda a la vista.
            const nuevo = limpiarTextoDecimal(e.target.value, true);
            const { valor: n, invalido: motivo } = analizarDecimal(nuevo, { decimales: maximos, permitirNegativo, comaEsMiles: true });
            setTexto(nuevo);
            setRechazado(motivo ? { texto: nuevo, motivo } : null);
            onCambio(n);
          }}
          onBlur={() => setEditando(false)}
          className={cn(CAMPO, "pl-9 pr-20 text-right font-mono tabular-nums", marcado && "border-destructive focus:border-destructive focus:ring-destructive/20")}
        />
        {monedas.length > 1 && onMoneda ? (
          <select
            aria-label={etiquetaMoneda}
            value={moneda}
            disabled={disabled}
            onChange={(e) => onMoneda(e.target.value)}
            className="absolute right-1.5 h-7 rounded-md border border-border bg-card px-1.5 font-mono text-etiqueta font-medium text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            {monedas.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        ) : (
          <span className="absolute right-3 font-mono text-etiqueta text-muted-foreground">{moneda}</span>
        )}
      </div>
      {aviso ? (
        <p id={idAviso} role="alert" className="text-control text-destructive">
          {aviso}
        </p>
      ) : null}
    </div>
  );
}
