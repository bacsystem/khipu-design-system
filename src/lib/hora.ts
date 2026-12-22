/**
 * Horas de `EntradaHora` y `EntradaFechaHora`. El valor es texto en 24 h (`"HH:mm"` o `"HH:mm:ss"`) y, con fecha,
 * `"YYYY-MM-DDTHH:mm"` en hora local sin zona. Lo que se ve puede ser de 12 h (`ciclo: "12"`), pero el valor no cambia.
 * Sin dependencias: lo usan los componentes y los tests de node.
 */

export type CicloHora = "12" | "24";

/** Por qué no sirve lo tecleado: no es una hora (`formato`) o está fuera de `min`/`max` (`rango`). */
export type MotivoInvalidoHora = "formato" | "rango";

export type OpcionesHora = {
  /** El valor lleva segundos (`HH:mm:ss`). */
  segundos?: boolean;
  /** Cómo se escribe en pantalla: 24 h (por defecto) o 12 h con `am`/`pm`. */
  ciclo?: CicloHora;
  /** Sufijos de 12 h. */
  am?: string;
  pm?: string;
  /** Límites inclusive, en 24 h (`HH:mm` o `HH:mm:ss`). Uno que no sea una hora se ignora. */
  min?: string;
  max?: string;
};

const DIA = 24 * 60 * 60;
const HORA = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;
const dosCifras = (n: number) => String(n).padStart(2, "0");
/** Para comparar sufijos: «p. m.», «P.M.» y «pm» son lo mismo. */
const sinAdornos = (texto: string) => texto.toLowerCase().replace(/[\s.]/g, "");

/** Segundos desde medianoche de un valor en 24 h, o `null` si no es una hora. */
export function segundosDelDia(valor: string | undefined): number | null {
  const m = valor?.match(HORA);
  if (!m) return null;
  const [h, min, s] = [Number(m[1]), Number(m[2]), Number(m[3] ?? 0)];
  return h < 24 && min < 60 && s < 60 ? h * 3600 + min * 60 + s : null;
}

function aValor(total: number, segundos: boolean): string {
  const hora = `${dosCifras(Math.floor(total / 3600))}:${dosCifras(Math.floor(total / 60) % 60)}`;
  return segundos ? `${hora}:${dosCifras(total % 60)}` : hora;
}

function enRango(total: number, min?: string, max?: string): boolean {
  const desde = segundosDelDia(min);
  const hasta = segundosDelDia(max);
  return (desde === null || total >= desde) && (hasta === null || total <= hasta);
}

/**
 * Lee lo tecleado (o un valor). No adivina: exige `h:mm` (dos cifras de minutos), con segundos solo si `segundos`, y en 12 h la
 * hora de 1 a 12 con su sufijo. Vacío es válido (`valor: ""`); lo inválido da `valor: ""` y su motivo.
 */
export function analizarHora(texto: string, { segundos = false, ciclo = "24", am = "a. m.", pm = "p. m.", min, max }: OpcionesHora = {}): { valor: string; motivo: MotivoInvalidoHora | null } {
  if (texto.trim() === "") return { valor: "", motivo: null };
  const malo = { valor: "", motivo: "formato" as const };
  let resto = sinAdornos(texto);
  let tarde: boolean | null = null;
  if (ciclo === "12") {
    const sufijo = [sinAdornos(am), sinAdornos(pm)].findIndex((s) => s !== "" && resto.endsWith(s));
    if (sufijo < 0) return malo;
    tarde = sufijo === 1;
    resto = resto.slice(0, -sinAdornos(tarde ? pm : am).length);
  }
  const m = resto.match(HORA);
  if (!m || (m[3] !== undefined && !segundos)) return malo;
  let hora = Number(m[1]);
  if (tarde !== null) {
    if (hora < 1 || hora > 12) return malo;
    hora = (hora % 12) + (tarde ? 12 : 0);
  }
  const total = segundosDelDia(`${hora}:${m[2]}:${m[3] ?? "00"}`);
  if (total === null) return malo;
  return enRango(total, min, max) ? { valor: aValor(total, segundos), motivo: null } : { valor: "", motivo: "rango" };
}

/** El valor como se escribe en pantalla: «14:30» o «2:30 p. m.». Lo que no sea una hora se devuelve tal cual, para que se vea. */
export function formatearHora(valor: string, { segundos = false, ciclo = "24", am = "a. m.", pm = "p. m." }: OpcionesHora = {}): string {
  const total = segundosDelDia(valor);
  if (total === null || (!segundos && valor.length > 5)) return valor;
  const texto = aValor(total, segundos);
  if (ciclo !== "12") return texto;
  const hora = Math.floor(total / 3600);
  return `${hora % 12 || 12}${texto.slice(2)} ${hora < 12 ? am : pm}`;
}

/** Los valores de la lista: de `min` (o 00:00) a `max` (o el fin del día) cada `paso` minutos (30 si `paso` no es un entero positivo). */
export function listaHoras({ paso = 30, segundos = false, min, max }: Pick<OpcionesHora, "segundos" | "min" | "max"> & { paso?: number } = {}): string[] {
  const salto = (Number.isInteger(paso) && paso > 0 ? paso : 30) * 60;
  const unidad = segundos ? 1 : 60;
  const inicio = Math.ceil((segundosDelDia(min) ?? 0) / unidad) * unidad;
  const fin = segundosDelDia(max) ?? DIA - 1;
  const horas: string[] = [];
  for (let t = inicio; t <= fin && t < DIA; t += salto) horas.push(aValor(t, segundos));
  return horas;
}

/** Las opciones que empiezan por lo tecleado (el cero inicial no cuenta: «9» encuentra «09:30»). */
export function filtrarHoras(opciones: string[], texto: string): string[] {
  const clave = (t: string) => sinAdornos(t).replace(/^0/, "");
  const buscado = clave(texto);
  return opciones.filter((o) => clave(o).startsWith(buscado));
}

const FECHA_HORA = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/;

/** Las dos partes de `"YYYY-MM-DDTHH:mm"`; cualquier otra cosa da las dos vacías. */
export function partirFechaHora(valor: string | undefined): { fecha: string; hora: string } {
  const m = valor?.match(FECHA_HORA);
  return m && segundosDelDia(m[2]) !== null ? { fecha: m[1], hora: m[2] } : { fecha: "", hora: "" };
}

/** `"YYYY-MM-DDTHH:mm"`, o `""` si falta una parte o queda fuera de `min`/`max` (inclusive; se comparan como texto). */
export function unirFechaHora(fecha: string, hora: string, min?: string, max?: string): string {
  if (!fecha || !hora) return "";
  const valor = `${fecha}T${hora}`;
  return (min && valor < min) || (max && valor > max) ? "" : valor;
}

/** Los límites de la hora en un día: solo aprietan en los días de `min` y de `max`; fuera del rango de fechas no vale ninguna hora. */
export function limitesHoraDelDia(fecha: string, min?: string, max?: string): { min?: string; max?: string } {
  const desde = partirFechaHora(min);
  const hasta = partirFechaHora(max);
  if (fecha && ((desde.fecha && fecha < desde.fecha) || (hasta.fecha && fecha > hasta.fecha))) return { min: "23:59", max: "00:00" };
  return { min: fecha && fecha === desde.fecha ? desde.hora : undefined, max: fecha && fecha === hasta.fecha ? hasta.hora : undefined };
}

/** Lo tecleado en `EntradaHora` mientras no coincide con `valor`: el texto, lo último que se emitió y si el aviso ya se debe ver. */
export type BorradorHora = { texto: string; emitido: string; avisado: boolean };

export type EstadoHora = { visto: string; borrador: BorradorHora | null };

/**
 * El estado de `EntradaHora` ante el `valor` actual. Si cambió desde fuera (no es lo que se acaba de emitir) manda él y lo tecleado
 * se descarta. Devuelve el mismo objeto si `valor` no cambió (se llama en cada render: otro objeto sería un bucle).
 */
export function sincronizarHora(estado: EstadoHora, valor: string): EstadoHora {
  if (estado.visto === valor) return estado;
  return { visto: valor, borrador: estado.borrador?.emitido === valor ? estado.borrador : null };
}

/** Las dos partes que `EntradaFechaHora` tiene elegidas, el `valor` visto y lo último que emitió. */
export type EstadoFechaHora = { visto: string; emitido: string; fecha: string; hora: string };

export const estadoFechaHora = (valor: string): EstadoFechaHora => ({ visto: valor, emitido: valor, ...partirFechaHora(valor) });

/** Como `sincronizarHora`: si `valor` es lo emitido, las partes se conservan (con `""` falta una); si no, salen de él. */
export function sincronizarFechaHora(estado: EstadoFechaHora, valor: string): EstadoFechaHora {
  if (estado.visto === valor) return estado;
  return estado.emitido === valor ? { ...estado, visto: valor } : estadoFechaHora(valor);
}

/** El borrador tras teclear `texto`. `emitido` es lo que se entrega a `onCambio`; el aviso ya a la vista sigue mientras no sirva. */
export function teclearHora(borrador: BorradorHora | null, texto: string, opciones: OpcionesHora = {}): BorradorHora {
  const { valor, motivo } = analizarHora(texto, opciones);
  return { texto, emitido: valor, avisado: borrador?.avisado === true && motivo !== null };
}

/** Al salir del campo o con Enter: lo que no sirve se queda y se avisa; lo válido se suelta, para escribirlo desde `valor` («9:30» → «09:30»). */
export function salirHora(borrador: BorradorHora | null, motivo: MotivoInvalidoHora | null): BorradorHora | null {
  return borrador && motivo ? { ...borrador, avisado: true } : null;
}

/** El motivo que se ve: lo tecleado no se marca hasta salir («1» pasa por inválido); un `valor` de fuera que no sirve, enseguida. */
export function motivoVisibleHora(borrador: BorradorHora | null, motivo: MotivoInvalidoHora | null): MotivoInvalidoHora | null {
  return borrador && !borrador.avisado ? null : motivo;
}

/** El valor que se entregó como `""` y ya sirve (cambiaron `min`/`max`), o `""` si no hay nada que recuperar. */
export function recuperable(borrador: BorradorHora | null, valorLeido: string): string {
  return borrador && borrador.emitido === "" ? valorLeido : "";
}

/** El texto del `setCustomValidity`: el aviso mientras no sirva (aunque aún no se vea) y `""`, que libera el `<form>`, cuando sirve. */
export function mensajeValidezHora(motivo: MotivoInvalidoHora | null, mensaje: string): string {
  return motivo ? mensaje : "";
}

/** Elegir una parte en `EntradaFechaHora`: `emitido` es lo que se entrega a `onCambio` (`""` si falta una parte o queda fuera). */
export function cambiarFechaHora(estado: EstadoFechaHora, parte: { fecha?: string; hora?: string }, min?: string, max?: string): EstadoFechaHora {
  const nuevo = { ...estado, ...parte };
  return { ...nuevo, emitido: unirFechaHora(nuevo.fecha, nuevo.hora, min, max) };
}
