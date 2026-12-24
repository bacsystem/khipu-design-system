"use client";

import { useState } from "react";
import { useAtributosCampo } from "@/components/formularios/campo-contexto";
import { Entrada } from "@/components/formularios/entrada";
import { GrupoEntrada } from "@/components/formularios/grupo-entrada";
import { useRechazoDecimal, type TextosAvisoDecimal } from "@/components/formularios/rechazo-decimal";
import { acotarDecimales, analizarDecimal, limpiarTextoDecimal, textoConDecimales, valorFinito, type MotivoInvalidoDecimal } from "@/lib/decimal";
import { cn } from "@/lib/utils";

const SIMBOLOS: Record<string, string> = { PEN: "S/", USD: "$", EUR: "€" };

/** Avisos de `EntradaMonto` (`ambiguo`, `decimales`, `negativo`); ver `TextosAvisoDecimal`. */
export type TextosEntradaMonto = TextosAvisoDecimal;

/**
 * Importe con moneda: prefijo con el símbolo, selector de moneda a la derecha y formato `1,234.50` al salir del campo.
 * `valor` es número (o null si está vacío o es inválido). Al teclear acepta `,` o `.` como decimal («12,5» = 12.5; «1.234,56» = 1234.56, reglas en `analizarDecimal` de `lib/decimal`) y hasta `decimales`
 * decimales (2 por defecto: un importe; un precio unitario admite hasta 10). **Nunca adivina ni redondea**: lo ambiguo («1,234», «2,500», «1,5,5»), lo que trae más decimales de los permitidos («1.234» con 2) y un
 * negativo sin `permitirNegativo` («-50») dejan el campo inválido, `onCambio(null)` en el acto y el texto tecleado a la vista para que se corrija; el aviso propio (`textos`), el borde rojo y `aria-invalid` llegan al salir del campo, no en cada tecla (`1.234,56` pasa por `1.234` mientras se teclea).
 * Un padre que guarda `v ?? 0` o ignora el `null` no borra el rechazo: sigue hasta que el texto cambie o el padre ponga otro número. `onInvalido` entrega el motivo y `mostrarAviso={false}` deja el mensaje a la app (p. ej. al `error` de su `Campo`).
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
  mostrarAviso = true,
  onInvalido,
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
  /** `false` no pinta el aviso propio (ni lo suma a `aria-describedby`): la app lo muestra, por ejemplo con `onInvalido` en el `error` de su `Campo`. El borde rojo y `aria-invalid` siguen. */
  mostrarAviso?: boolean;
  /** El motivo por el que lo tecleado no se puede leer (`"ambiguo"`, `"decimales"`, `"negativo"`), o `null` cuando ya se puede; se avisa en el acto, aunque el aviso propio espere a que se salga del campo. */
  onInvalido?: (motivo: MotivoInvalidoDecimal | null) => void;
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
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const [r, conectarInput] = useRechazoDecimal({ id, valor: actual, invalidoCampo: a.invalido, describidoPor: a["aria-describedby"], textos, mostrarAviso, onInvalido });
  const mostrado = r.textoRechazado ?? (editando ? texto : conMiles);

  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <GrupoEntrada
        prefijo={<span className="-ms-px font-mono text-control">{SIMBOLOS[moneda] ?? moneda}</span>}
        // La moneda ocupa 80 px desde el borde, con selector o sin él: el importe termina siempre en el mismo sitio.
        // Va como acción también cuando es texto: un `sufijo` de elemento quedaría oculto al lector de pantalla.
        accionFin={
          monedas.length > 1 && onMoneda ? (
            <div className="flex w-19 justify-end">
              <select
                aria-label={etiquetaMoneda}
                value={moneda}
                disabled={disabled}
                onChange={(e) => onMoneda(e.target.value)}
                className="me-px h-7 rounded-md border border-border bg-card px-1.5 font-mono text-etiqueta font-medium text-foreground shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                {monedas.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <span className="flex w-19 justify-end pe-1.75 font-mono text-etiqueta text-muted-foreground">{moneda}</span>
          )
        }
      >
        <Entrada
          id={id}
          ref={conectarInput}
          onKeyDown={(e) => {
            // Enter envía el `<form>` sin salir del campo: el aviso llega igual (y la validación nativa lo bloquea).
            if (e.key === "Enter") r.alSalir();
          }}
          inputMode="decimal"
          value={mostrado}
          disabled={disabled}
          invalido={r.marcado}
          aria-describedby={r.ariaDescribedby}
          onFocus={() => {
            setTexto(textoConDecimales(actual, { minimos, maximos }));
            setEditando(true);
          }}
          onChange={(e) => {
            // Es dinero: no se adivina. Lo ambiguo, lo que trae decimales de más y un negativo sin `permitirNegativo` se rechazan con `null` y el texto se queda a la vista.
            const nuevo = limpiarTextoDecimal(e.target.value, true);
            const { valor: n, invalido: motivo } = analizarDecimal(nuevo, { decimales: maximos, permitirNegativo });
            setTexto(nuevo);
            r.registrar(nuevo, motivo);
            onCambio(n);
          }}
          onBlur={() => {
            setEditando(false);
            r.alSalir();
          }}
          className="ps-2.25 pe-0 text-right font-mono tabular-nums"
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
