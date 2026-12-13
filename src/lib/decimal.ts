/**
 * Texto ↔ número de los campos decimales (`EntradaDecimal`, `EntradaMonto`). Sin dependencias, para poder probarlo solo.
 *
 * Reglas del texto que se escribe (pensadas para es-PE, donde se teclea coma o punto):
 * - Solo se conservan dígitos, `.`, `,` y un `-` inicial (este último únicamente si `negativo`). Espacios y letras se descartan.
 * - Un separador suelto, `.` o `,`, es el decimal: «12,5» y «12.5» valen 12.5; «0,125» vale 0.125.
 *   **Excepción (miles):** si va seguido de exactamente 3 dígitos, la parte entera tiene 1–3 dígitos y no empieza por 0, y el campo
 *   tiene menos de 3 decimales, es separador de miles: «1,234» vale 1234 y «2,500» vale 2500; con la coma siempre; un punto suelto solo en campos enteros (`decimales === 0`: «1.500» vale 1500, «12.000» vale 12000); con 1 o 2 decimales sigue siendo decimal («1.250» vale 1.25), y «1.5» o «0.500» en un entero se leen como decimales (después se truncan a 1 y 0). Es lo que se ve en
 *   pantalla (`1,234.50`), y con 2 decimales «1.234» como decimal no cabría: se leería 1.23, mil veces menos. Con `decimales >= 3`
 *   «1,234» vale 1.234.
 * - Con los dos a la vez, el último es el decimal y el otro agrupa miles: «1.234,56» y «1,234.56» valen 1234.56.
 * - Un mismo separador repetido («1.234.567») solo puede agrupar miles: vale 1234567.
 */

const PERMITIDOS = /[^\d.,]/g;

/** Quita lo que no puede formar parte de un número; deja el separador que el usuario tecleó. */
export function limpiarTextoDecimal(crudo: string, negativo = false): string {
  const signo = negativo && crudo.trimStart().startsWith("-") ? "-" : "";
  return signo + crudo.replace(PERMITIDOS, "");
}

/**
 * Texto limpio → número, o `null` si no hay ningún dígito («», «-», «.»). No redondea ni acota.
 * `comaEsMiles`: si una coma suelta seguida de exactamente 3 dígitos (con parte entera de 1–3 dígitos que no empieza por 0) es de miles («1,180» = 1180). Por defecto lo es solo con menos de 3
 * decimales; `EntradaMonto` lo pasa siempre en `true`, porque es dinero y sin foco muestra la coma como separador de miles («1,180.00»), aunque admita hasta 10 decimales.
 */
export function parsearDecimal(texto: string, decimales = 2, { comaEsMiles }: { comaEsMiles?: boolean } = {}): number | null {
  const negativo = texto.trimStart().startsWith("-");
  const cuerpo = texto.replace(PERMITIDOS, "");
  if (!/\d/.test(cuerpo)) return null;
  const punto = cuerpo.lastIndexOf(".");
  const coma = cuerpo.lastIndexOf(",");
  const ultimo = Math.max(punto, coma);
  const sep = ultimo === punto ? "." : ",";
  const repetido = cuerpo.split(sep).length > 2;
  const mezcla = punto >= 0 && coma >= 0;
  let entero: string;
  let fraccion: string;
  const miles = !mezcla && !repetido && ultimo >= 0 && (sep === "," || decimales === 0) && (comaEsMiles ?? decimales < 3) && /^[1-9]\d{0,2}$/.test(cuerpo.slice(0, ultimo)) && /^\d{3}$/.test(cuerpo.slice(ultimo + 1));
  if (ultimo < 0 || (repetido && !mezcla) || miles) {
    entero = cuerpo.replace(/[.,]/g, "");
    fraccion = "";
  } else {
    entero = cuerpo.slice(0, ultimo).replace(/[.,]/g, "");
    fraccion = cuerpo.slice(ultimo + 1);
  }
  const n = Number(`${entero || "0"}.${fraccion || "0"}`);
  return Number.isFinite(n) ? (negativo ? -n : n) : null;
}

/** Por qué un texto no se puede leer como número sin adivinar (`analizarDecimal`). */
export type MotivoInvalidoDecimal = "ambiguo" | "decimales" | "negativo";

/**
 * Texto → número **sin adivinar ni redondear** (lo usa `EntradaMonto`; `parsearDecimal` conserva sus reglas para `EntradaDecimal` y `StepperNumerico`).
 * `valor` es el número, o `null` si el texto está vacío o es inválido; `invalido` dice por qué:
 * - `"negativo"`: empieza por `-` y no se pasó `permitirNegativo` (incluye `-`, `-0`, `-50`). Con `permitirNegativo`, `-50` vale -50, `-0` vale 0 y `-` solo es `null` (se está tecleando).
 * - `"ambiguo"`: admite dos lecturas o ninguna válida. Un separador suelto seguido de 3 dígitos (con 1–3 enteros que no empiezan por 0) puede ser de miles: la coma (`1,234`, `2,500`) lo es siempre ambigua con menos de 3 decimales
 *   —o con cualquiera si `comaEsMiles`— y el punto solo en campos enteros (`decimales === 0`). Un separador repetido que no agrupa de a 3 dígitos (`1,5,5`, `1,23,4`) o una mezcla con un grupo mal formado también.
 * - `"decimales"`: más decimales de los que admite el campo (`1.234` con 2): no se redondea.
 * Sin avisar valen `12,5`, `1,5`, `0,125` (con 3 decimales), `1.234,56`, `1,234.56`, `1,234,567` y `1.234.567`.
 */
export function analizarDecimal(
  texto: string,
  { decimales, permitirNegativo = false, comaEsMiles = false }: { decimales: number; permitirNegativo?: boolean; comaEsMiles?: boolean },
): { valor: number | null; invalido?: MotivoInvalidoDecimal } {
  const negativo = texto.trimStart().startsWith("-");
  if (negativo && !permitirNegativo) return { valor: null, invalido: "negativo" };
  const cuerpo = texto.replace(PERMITIDOS, "");
  if (!/\d/.test(cuerpo)) return { valor: null };
  const punto = cuerpo.lastIndexOf(".");
  const coma = cuerpo.lastIndexOf(",");
  const ultimo = Math.max(punto, coma);
  const sep = ultimo === punto ? "." : ",";
  const otro = sep === "." ? "," : ".";
  const agrupa = (parte: string, s: string) => parte.split(s).length === 1 || new RegExp(`^[1-9]\\d{0,2}(?:\\${s}\\d{3})+$`).test(parte);
  const ambiguo = { valor: null, invalido: "ambiguo" } as const;
  let entero: string;
  let fraccion = "";
  if (ultimo < 0) {
    entero = cuerpo;
  } else if (punto >= 0 && coma >= 0) {
    // Los dos a la vez: el último es el decimal y el otro agrupa miles.
    const parteEntera = cuerpo.slice(0, ultimo);
    fraccion = cuerpo.slice(ultimo + 1);
    if (/[.,]/.test(fraccion) || parteEntera.includes(sep) || !agrupa(parteEntera, otro)) return ambiguo;
    entero = parteEntera.replaceAll(otro, "");
  } else if (cuerpo.split(sep).length > 2) {
    // Un mismo separador repetido solo puede agrupar miles.
    if (!agrupa(cuerpo, sep)) return ambiguo;
    entero = cuerpo.replaceAll(sep, "");
  } else {
    entero = cuerpo.slice(0, ultimo);
    fraccion = cuerpo.slice(ultimo + 1);
    const formaDeMiles = /^[1-9]\d{0,2}$/.test(entero) && /^\d{3}$/.test(fraccion);
    if (formaDeMiles && ((sep === "," && (decimales < 3 || comaEsMiles)) || (sep === "." && decimales === 0))) return ambiguo;
  }
  if (fraccion.length > decimales) return { valor: null, invalido: "decimales" };
  const n = Number(`${entero || "0"}.${fraccion || "0"}`);
  if (!Number.isFinite(n)) return { valor: null };
  return { valor: negativo && n !== 0 ? -n : n };
}

/** Cuántos decimales tiene el texto más corto de `n` (`0.1 + 0.2` tiene 17), sin notación exponencial: `5e-7` tiene 7. */
function decimalesDe(n: number): number {
  const m = /^(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(Math.abs(n)));
  if (!m) return Number.POSITIVE_INFINITY;
  return Math.max(0, (m[2]?.length ?? 0) - Number(m[3] ?? 0));
}

/**
 * Redondea a `decimales` (0 = entero: se trunca, como las unidades) y acota a `max` (en cada cambio).
 * Un número que ya tiene a lo más `decimales` decimales se devuelve tal cual: multiplicar por 10^decimales y dividir redondea en coma flotante y, con 10 decimales, deja 262144.03 en
 * 262144.0300000001. Solo cuando tiene más se redondea, y el resultado pasa por `toFixed` para quedar en el double más cercano al decimal redondeado.
 */
export function ajustarDecimal(n: number, decimales: number, max?: number): number {
  const acotar = (r: number) => (max !== undefined ? Math.min(max, r) : r);
  if (decimales === 0) return acotar(Math.trunc(n));
  if (!Number.isFinite(n) || decimalesDe(n) <= decimales) return acotar(n);
  const f = 10 ** decimales;
  // Con muchos enteros y muchos decimales `n * f` pasa de 2^53 y multiplicar pierde cifras: se redondea el texto.
  const r = Math.abs(n) * f > Number.MAX_SAFE_INTEGER ? n : Math.round((n + Number.EPSILON * Math.sign(n)) * f) / f;
  return acotar(Number(r.toFixed(decimales)));
}

/** Número → texto normalizado de un campo (punto decimal, sin ceros de relleno): 12.5, 3, «» si no hay valor. */
export function textoDeDecimal(valor: number | null): string {
  return valor == null || !Number.isFinite(valor) ? "" : String(valor);
}

/**
 * Lo que un campo hace con el texto recién escrito: lo limpia, calcula el número que comunica y, si supera un `max` no negativo, reescribe
 * el texto con el tope (así lo que se ve es lo que se envía, también con Enter sin salir del campo). El redondeo a
 * `decimales` no reescribe el texto mientras se teclea: se normaliza al salir.
 */
export function interpretarEntrada(crudo: string, { decimales, max, negativo = false, comaEsMiles }: { decimales: number; max?: number; negativo?: boolean; comaEsMiles?: boolean }): { texto: string; valor: number | null } {
  const limpio = limpiarTextoDecimal(crudo, negativo);
  const n = parsearDecimal(limpio, decimales, { comaEsMiles });
  if (n === null) return { texto: limpio, valor: null };
  const valor = ajustarDecimal(n, decimales, max);
  return { texto: max !== undefined && max >= 0 && n > max ? textoDeDecimal(valor) : limpio, valor };
}

/**
 * Con el foco puesto, ¿es `valor` solo la normalización de lo que el campo comunicó (el padre guarda `v ?? 0`, redondea o
 * acota igual)? Entonces el texto no se toca: borrar no deja «0» ni teclear «7» deja «07». Si no lo es, vino de fuera y se aplica.
 */
export function esNormalizacionDelTexto(texto: string, valor: number | null, { decimales, max, comaEsMiles }: { decimales: number; max?: number; comaEsMiles?: boolean }): boolean {
  const n = parsearDecimal(texto, decimales, { comaEsMiles });
  if (n === null) return valor === null || valor === 0;
  return valor === ajustarDecimal(n, decimales, max);
}

/** Lo más que SUNAT admite en un monto, un precio o una cantidad: hasta 10 decimales (`An..12,10`). */
export const MAXIMO_DE_DECIMALES = 10;

/** Una cantidad de decimales válida: entera, entre 0 y `MAXIMO_DE_DECIMALES`. Si no es un número (`NaN`), `siNoEsNumero` (2 por defecto): `toLocaleString` lanza con un `NaN`. */
export function acotarDecimales(decimales: number, siNoEsNumero = 2): number {
  const d = Number.isFinite(decimales) ? Math.trunc(decimales) : siNoEsNumero;
  return Math.min(MAXIMO_DE_DECIMALES, Math.max(0, d));
}

/** Un valor que el campo puede mostrar y operar: un número finito; `null` si no (un `NaN` del padre no entra al campo). */
export function valorFinito(valor: number | null | undefined): number | null {
  return typeof valor === "number" && Number.isFinite(valor) ? valor : null;
}

/** Los negativos se admiten solo si no hay `min` o `min` es negativo: la misma regla al teclear y al pulsar ↓. */
export function admiteNegativos(min: number | undefined): boolean {
  return min === undefined || min < 0;
}

/** Al salir de un campo con `min`: el valor, o `min` si quedó por debajo. */
export function acotarAlMinimo(valor: number | null, min: number | undefined): number | null {
  return valor !== null && min !== undefined && valor < min ? min : valor;
}

/** Lo que hay que confirmar al salir del campo: `min` si el valor quedó por debajo, y `undefined` si no hay nada que cambiar. */
export function cambioAlSalir(valor: number | null, min: number | undefined): number | null | undefined {
  const acotado = acotarAlMinimo(valor, min);
  return acotado !== valor ? acotado : undefined;
}

/**
 * Si pulsar un botón ± le da el foco al campo: con un mouse sí (↑/↓ siguen respondiendo), con el dedo o un lápiz no, porque en el móvil abriría el teclado en cada toque.
 * `pointerType` es el del `pointerdown` del botón; sin dato se trata como mouse.
 */
export function enfocaAlPulsar(pointerType: string | undefined): boolean {
  return pointerType !== "touch" && pointerType !== "pen";
}

/** El paso de las flechas con modificadores, como en un campo numérico nativo: Mayús lo multiplica por 10 y Alt lo divide entre 10. */
export function pasoConModificadores(paso: number, { shift = false, alt = false }: { shift?: boolean; alt?: boolean }): number {
  return shift ? paso * 10 : alt ? paso / 10 : paso;
}

/**
 * Número → texto con al menos `minimos` decimales y, si tiene más, los que tenga hasta `maximos`, sin cortarlos: con 2 y 10, 118 → «118.00», 118.5 → «118.50», 100.123456 → «100.123456».
 * `miles` agrega la coma de miles («1,180.50»); sin ella es el texto editable («1180.50»). «» si no hay valor.
 */
export function textoConDecimales(valor: number | null, { minimos, maximos, miles = false }: { minimos: number; maximos: number; miles?: boolean }): string {
  if (valor == null || !Number.isFinite(valor)) return "";
  return valor.toLocaleString("en-US", { useGrouping: miles, minimumFractionDigits: Math.min(minimos, maximos), maximumFractionDigits: maximos });
}

/**
 * El valor tras pulsar + (`direccion` 1) o − (-1) en un campo con pasos: suma o resta `paso`, redondea a `decimales` (0.1 + 0.2 da 0.3, no 0.30000000000000004) y respeta `min` y `max`.
 * Sin valor parte de 0.
 */
export function moverValor(valor: number | null, direccion: 1 | -1, { paso = 1, min, max, decimales }: { paso?: number; min?: number; max?: number; decimales: number }): number {
  const siguiente = ajustarDecimal((valor ?? 0) + direccion * paso, decimales);
  const acotado = max !== undefined ? Math.min(max, siguiente) : siguiente;
  return min !== undefined ? Math.max(min, acotado) : acotado;
}
