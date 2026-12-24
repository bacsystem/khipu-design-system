/**
 * Aritmética de fechas para el calendario de `EntradaFecha`. Todo es ISO `YYYY-MM-DD` en hora local: una fecha de
 * calendario no tiene zona horaria, y construirla con `new Date("2026-09-01")` (UTC) la corría un día en Lima.
 * Sin dependencias de ejecución (solo un tipo de `lib/formato`): lo usan los componentes y los tests de node.
 */

import type { LocaleFecha } from "@/lib/formato";

export type DiaCalendario = { iso: string; dia: number; delMes: boolean };

/** Nombres de mes del calendario (en Perú se escribe «Setiembre»). */
const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre"];

const MESES_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Encabezados de columna, semana de lunes a domingo. */
export const DIAS_SEMANA = [
  { corto: "L", largo: "lunes" },
  { corto: "M", largo: "martes" },
  { corto: "M", largo: "miércoles" },
  { corto: "J", largo: "jueves" },
  { corto: "V", largo: "viernes" },
  { corto: "S", largo: "sábado" },
  { corto: "D", largo: "domingo" },
];

export const DIAS_SEMANA_EN = [
  { corto: "M", largo: "Monday" },
  { corto: "T", largo: "Tuesday" },
  { corto: "W", largo: "Wednesday" },
  { corto: "T", largo: "Thursday" },
  { corto: "F", largo: "Friday" },
  { corto: "S", largo: "Saturday" },
  { corto: "S", largo: "Sunday" },
];

const dosCifras = (n: number) => String(n).padStart(2, "0");

/** `Date` local (mediodía, lejos de cualquier cambio de horario) a ISO `YYYY-MM-DD`. */
export function aIso(fecha: Date): string {
  return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
}

/** ISO `YYYY-MM-DD` a `Date` local al mediodía, o `null` si no es una fecha válida. */
export function desdeIso(iso: string | undefined): Date | null {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const fecha = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return fecha.getMonth() === Number(m[2]) - 1 ? fecha : null;
}

export function hoyIso(): string {
  return aIso(new Date());
}

export function sumarDias(iso: string, dias: number): string {
  const fecha = desdeIso(iso) ?? new Date();
  fecha.setDate(fecha.getDate() + dias);
  return aIso(fecha);
}

/** Suma meses; si el día no existe en el mes de destino (31 → febrero) queda en el último día. */
export function sumarMeses(iso: string, meses: number): string {
  const fecha = desdeIso(iso) ?? new Date();
  const dia = fecha.getDate();
  fecha.setDate(1);
  fecha.setMonth(fecha.getMonth() + meses);
  const ultimo = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0).getDate();
  fecha.setDate(Math.min(dia, ultimo));
  return aIso(fecha);
}

/** Si `iso` está entre `min` y `max` (inclusive). Las ISO se comparan como texto. */
export function dentroDeRango(iso: string, min?: string, max?: string): boolean {
  return (!min || iso >= min) && (!max || iso <= max);
}

/** `iso` llevado al límite más cercano si cae fuera de `min`/`max`; las ISO se comparan como texto. */
export function acotarFecha(iso: string, min?: string, max?: string): string {
  if (min && iso < min) return min;
  return max && iso > max ? max : iso;
}

const MESES_POR_LOCALE: Record<LocaleFecha, readonly string[]> = { es: MESES, en: MESES_EN };

/** «Setiembre 2026» (`es`) o «September 2026» (`en`); otro idioma cae en castellano. `mes` empieza en 0. */
export function nombreMes(anio: number, mes: number, locale: LocaleFecha = "es"): string {
  const meses = Object.hasOwn(MESES_POR_LOCALE, locale) ? MESES_POR_LOCALE[locale] : MESES;
  return `${meses[mes]} ${anio}`;
}

/** Seis semanas (lunes a domingo) que contienen el mes; los días de los meses vecinos van con `delMes: false`. */
export function semanasDelMes(anio: number, mes: number): DiaCalendario[][] {
  const primero = new Date(anio, mes, 1, 12);
  const desfase = (primero.getDay() + 6) % 7; // lunes = 0
  const inicio = new Date(anio, mes, 1 - desfase, 12);
  const semanas: DiaCalendario[][] = [];
  for (let s = 0; s < 6; s++) {
    const semana: DiaCalendario[] = [];
    for (let d = 0; d < 7; d++) {
      const fecha = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + s * 7 + d, 12);
      semana.push({ iso: aIso(fecha), dia: fecha.getDate(), delMes: fecha.getMonth() === mes });
    }
    semanas.push(semana);
  }
  return semanas;
}

/** Tramo de fechas ISO; cualquiera de los dos extremos puede faltar. */
export type RangoFechas = { desde?: string; hasta?: string };

/** Clic en un calendario de rango: sin `desde`, o con el rango completo, empieza otro; con solo `desde`, un día anterior lo sustituye. */
export function elegirEnRango({ desde, hasta }: RangoFechas, dia: string): RangoFechas {
  return desde && !hasta && dia >= desde ? { desde, hasta: dia } : { desde: dia };
}

/**
 * Elección desde una de las dos fechas de `EntradaRangoFechas`. `cerrar` dice si el calendario ya terminó; si no, queda esperando `hasta`.
 * Un `desde` nuevo posterior a `hasta` la vacía.
 */
export function elegirExtremo({ desde, hasta }: RangoFechas, dia: string, extremo: "desde" | "hasta"): { rango: RangoFechas; cerrar: boolean } {
  if (extremo === "hasta" && (!desde || dia >= desde)) return { rango: { desde, hasta: dia }, cerrar: true };
  return { rango: { desde: dia, hasta: hasta && hasta >= dia ? hasta : undefined }, cerrar: false };
}

/** Suma meses a un `YYYY-MM`. */
export function sumarAlMes(mes: string, meses: number): string {
  return sumarMeses(`${mes}-01`, meses).slice(0, 7);
}

/**
 * Primer mes (`YYYY-MM`) que se muestra cuando caben `cuantos`: se mueve lo justo para que `mesFoco` quede a la vista. Con dos,
 * si el segundo cae después de `max` se retrocede uno, para no abrir con un mes entero deshabilitado.
 */
export function primerMesVisible(vista: string, mesFoco: string, cuantos: number, min?: string, max?: string): string {
  if (cuantos === 1) return mesFoco;
  let primero = vista;
  if (mesFoco < primero) primero = mesFoco;
  else if (mesFoco > sumarAlMes(primero, cuantos - 1)) primero = sumarAlMes(mesFoco, 1 - cuantos);
  const sobra = !!max && sumarAlMes(primero, cuantos - 1) > max.slice(0, 7);
  return sobra && (!min || sumarAlMes(primero, -1) >= min.slice(0, 7)) ? sumarAlMes(primero, -1) : primero;
}

/** ¿Es un mes `YYYY-MM`? */
export const esMesIso = (mes: unknown): mes is string => typeof mes === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(mes);

/** `mes` llevado al límite más cercano si cae fuera de `min`/`max` (`YYYY-MM`); un límite que no es un mes no cuenta. */
export function acotarMes(mes: string, min?: string, max?: string): string {
  return acotarFecha(mes, esMesIso(min) ? min : undefined, esMesIso(max) ? max : undefined);
}
