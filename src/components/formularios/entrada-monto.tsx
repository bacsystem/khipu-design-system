"use client";

import { useState } from "react";
import { acotarDecimales, interpretarEntrada, textoConDecimales, valorFinito } from "@/lib/decimal";
import { CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const SIMBOLOS: Record<string, string> = { PEN: "S/", USD: "$", EUR: "€" };

/**
 * Importe con moneda: prefijo con el símbolo, selector de moneda a la derecha y formato `1,234.50` al salir del campo.
 * `valor` es número (o null si está vacío); no admite negativos. Al teclear acepta `,` o `.` como decimal («12,5» = 12.5;
 * «1.234,56» = 1234.56, reglas en `lib/decimal`; una coma seguida de 3 dígitos es de miles: «1,180» = 1180, también con `decimales >= 3`) y conserva hasta `decimales` decimales (2 por defecto: un importe;
 * un precio unitario admite hasta 10).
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
  /** Decimales que se conservan (por defecto 2; hasta 10, lo que SUNAT admite en un precio unitario). Lo tecleado de más se redondea. */
  decimales?: number;
  /** Decimales que se muestran como mínimo, rellenando con ceros (por defecto 2): `118` se ve «118.00». Nunca más que `decimales`. */
  decimalesMinimos?: number;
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
  const mostrado = editando ? texto : conMiles;

  return (
    <div className={cn("relative flex items-center", className)}>
      <span className="pointer-events-none absolute left-3 font-mono text-control text-muted-foreground">{SIMBOLOS[moneda] ?? moneda}</span>
      <input
        id={id}
        inputMode="decimal"
        value={mostrado}
        disabled={disabled}
        onFocus={() => {
          setTexto(textoConDecimales(actual, { minimos, maximos }));
          setEditando(true);
        }}
        onChange={(e) => {
          // Es dinero: una coma seguida de 3 dígitos es de miles («1,180» = 1180) aunque admita 10 decimales, como la que muestra sin foco.
          const { texto: nuevo, valor: n } = interpretarEntrada(e.target.value, { decimales: maximos, comaEsMiles: true });
          setTexto(nuevo);
          onCambio(n);
        }}
        onBlur={() => setEditando(false)}
        className={cn(CAMPO, "pl-9 pr-20 text-right font-mono tabular-nums")}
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
  );
}
