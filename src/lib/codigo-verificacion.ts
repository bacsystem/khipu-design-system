/**
 * Lógica pura de `CampoCodigo` (`formularios/campo-codigo`): el código es una cadena de dígitos **sin huecos** (lo escrito
 * va siempre de la primera casilla en adelante), así el modo controlado y el no controlado guardan lo mismo y `onCambio`
 * nunca recibe un código con espacios. Cada función devuelve el código nuevo y la casilla que debe quedar con el foco.
 */

/** Longitud por defecto: los códigos de un solo uso por correo o SMS son de 6 dígitos. */
export const LONGITUD_CODIGO = 6;

export type EstadoCodigo = { codigo: string; foco: number };

/** Solo los dígitos ASCII de `texto`, hasta `longitud` (pegar «123 456» o «123-456» da «123456»). */
export function soloDigitos(texto: string, longitud: number): string {
  return texto.replace(/[^0-9]/g, "").slice(0, longitud);
}

/** Casilla que puede recibir el foco: ni más allá de la primera vacía ni fuera del rango. */
export function casillaAlcanzable(codigo: string, indice: number, longitud: number): number {
  return Math.max(0, Math.min(indice, codigo.length, longitud - 1));
}

/**
 * Escribe `texto` desde la casilla `indice`. Un dígito reemplaza al de esa casilla (o se añade si es la primera vacía);
 * varios dígitos (pegar, el autocompletado del código de un SMS o un teclado que entrega todo junto) rellenan desde ahí,
 * y si traen el código entero lo ponen completo aunque se peguen en cualquier casilla. Sin dígitos no cambia nada.
 */
export function escribirDigitos(codigo: string, indice: number, texto: string, longitud: number): EstadoCodigo {
  const digitos = soloDigitos(texto, longitud);
  const desde = casillaAlcanzable(codigo, indice, longitud);
  if (!digitos) return { codigo, foco: desde };
  if (digitos.length === longitud) return { codigo: digitos, foco: longitud - 1 };
  const nuevo = (codigo.slice(0, desde) + digitos + codigo.slice(desde + digitos.length)).slice(0, longitud);
  return { codigo: nuevo, foco: Math.min(desde + digitos.length, longitud - 1) };
}

/**
 * Retroceso en la casilla `indice`: si tiene dígito lo borra (los de la derecha se corren para no dejar huecos) y el foco
 * se queda; si está vacía, borra el de la casilla anterior y el foco va a ella.
 */
export function borrarDigito(codigo: string, indice: number, longitud: number): EstadoCodigo {
  const desde = casillaAlcanzable(codigo, indice, longitud);
  if (desde < codigo.length) return { codigo: codigo.slice(0, desde) + codigo.slice(desde + 1), foco: desde };
  if (desde === 0) return { codigo, foco: 0 };
  return { codigo: codigo.slice(0, desde - 1) + codigo.slice(desde), foco: desde - 1 };
}

/**
 * Lo que el usuario acaba de escribir en una casilla, leyendo su `value` tras el cambio. La casilla no tiene `maxLength`
 * (el autocompletado del código entra entero en una sola), así que al teclear sobre un dígito llega «35»: el nuevo es el
 * que está justo antes del cursor. Con más de dos caracteres es un pegado o un autocompletado y se devuelve todo.
 */
export function textoEscrito(valor: string, anterior: string, cursor: number | null): string {
  if (valor.length === 2 && anterior.length === 1 && valor.includes(anterior)) {
    const posicion = cursor === null ? valor.length : cursor;
    return valor.charAt(Math.max(0, posicion - 1));
  }
  return valor;
}
