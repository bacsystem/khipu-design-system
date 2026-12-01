import { encode } from "uqr";
import { cn } from "@/lib/utils";

/** Nivel de corrección de errores del QR: L 7 %, M 15 %, Q 25 %, H 30 % de módulos recuperables. */
export type NivelCorreccionQR = "L" | "M" | "Q" | "H";

/** Zona de silencio que exige la norma (ISO/IEC 18004): 4 módulos claros alrededor del símbolo. */
export const ZONA_SILENCIO_QR = 4;

/**
 * La matriz del QR con su zona de silencio de 4 módulos ya incluida (`true` = módulo oscuro), su versión (1–40) y su
 * lado en módulos (`4 · versión + 17 + 8`). Función pura y determinista: la misma entrada da la misma matriz.
 *
 * Lanza `RangeError("Data too long")` si `valor` no cabe en un QR versión 40 (en bytes UTF-8: 2953 con `L`, 2331 con
 * `M`, 1663 con `Q`, 1273 con `H`): quien lo usa debe acotar `valor` (una URI `otpauth` ronda los 110 bytes).
 */
export function matrizQR(valor: string, nivel: NivelCorreccionQR = "M") {
  const { data, version, size } = encode(valor, { ecc: nivel, border: ZONA_SILENCIO_QR });
  return { modulos: data, version, lado: size };
}

/**
 * El `d` de un `<path>` con todos los módulos oscuros, una tira horizontal por cada racha de la fila
 * (`M x y h n v1 h-n z`), en unidades de módulo: el `viewBox` es `0 0 lado lado`.
 */
export function rutaModulosQR(modulos: readonly (readonly boolean[])[]) {
  let d = "";
  modulos.forEach((fila, y) => {
    let x = 0;
    while (x < fila.length) {
      if (!fila[x]) {
        x++;
        continue;
      }
      const inicio = x;
      while (x < fila.length && fila[x]) x++;
      const n = x - inicio;
      d += `M${inicio} ${y}h${n}v1h-${n}z`;
    }
  });
  return d;
}

/** Lado real del SVG en px: el mayor múltiplo del lado en módulos que cabe en `tamano` (mínimo 1 px por módulo). */
export function ladoEnPixelesQR(tamano: number, lado: number) {
  return Math.max(1, Math.floor(tamano / lado)) * lado;
}

/**
 * Código QR como SVG en línea, sin canvas ni red: se dibuja igual en el servidor y en el cliente (no lleva
 * `"use client"`). Pensado para el enrolamiento de 2FA (`otpauth://…`), enlaces de pago o de descarga.
 *
 * Colores: fondo (zona de silencio incluida) `--codigo-foreground` y módulos `--codigo`, el par de los bloques de
 * código, que es claro / casi negro **en los dos temas y en todas las paletas**. Un lector de QR espera módulos oscuros
 * sobre fondo claro; con `--card`/`--foreground` el QR se invertiría en modo oscuro y muchos lectores no lo leen.
 *
 * Tamaño: cada módulo mide un número entero de px (sin bordes borrosos al escanear), así que el lado real es
 * `ladoEnPixelesQR(tamano, lado)` = `floor(tamano / lado) · lado`, igual o algo menor que `tamano`.
 *
 * Lanza `RangeError("Data too long")` si `valor` supera la capacidad del QR (ver `matrizQR`): acota `valor`.
 * Accesibilidad: muestra siempre el secreto como texto junto al QR (lectores de pantalla y equipos que no escanean).
 */
export function CodigoQR({
  valor,
  etiqueta,
  tamano = 192,
  nivelCorreccion = "M",
  className,
}: {
  /** El texto a codificar, p. ej. la URI `otpauth://totp/…` del enrolamiento de 2FA. */
  valor: string;
  /** Nombre accesible del QR (`role="img"` + `aria-label`), p. ej. «Código QR para la app de autenticación». */
  etiqueta: string;
  /** Lado máximo en px, zona de silencio incluida (por defecto 192); se redondea hacia abajo a módulos de px enteros. */
  tamano?: number;
  /** Corrección de errores (por defecto `M`). */
  nivelCorreccion?: NivelCorreccionQR;
  className?: string;
}) {
  const { modulos, lado } = matrizQR(valor, nivelCorreccion);
  const px = ladoEnPixelesQR(tamano, lado);
  return (
    <svg
      role="img"
      aria-label={etiqueta}
      viewBox={`0 0 ${lado} ${lado}`}
      width={px}
      height={px}
      shapeRendering="crispEdges"
      className={cn("block shrink-0", className)}
    >
      <rect width={lado} height={lado} className="fill-codigo-foreground" />
      <path d={rutaModulosQR(modulos)} className="fill-codigo" />
    </svg>
  );
}
