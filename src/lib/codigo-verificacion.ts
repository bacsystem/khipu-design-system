/**
 * Lógica de `CampoCodigo` (`formularios/campo-codigo`), sin React: el código es una cadena de dígitos **sin huecos** (lo
 * escrito va siempre de la primera casilla en adelante), así el modo controlado y el no controlado guardan lo mismo y
 * `onCambio` nunca recibe un código con espacios. Las funciones puras devuelven el código nuevo y la casilla que debe
 * quedar con el foco; `crearControlCodigo` reúne los manejadores de eventos de las casillas para probarlos sin DOM.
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

/** Una casilla, tal como la usa el control: basta con enfocarla y seleccionar su contenido. */
export type CasillaCodigo = { focus: () => void; select: () => void };

/** La parte de un evento de teclado que lee el control. */
export type TeclaCodigo = { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; preventDefault: () => void };

/** La parte de un evento de pegado que lee el control. */
export type PegadoCodigo = { clipboardData: { getData: (formato: string) => string }; preventDefault: () => void };

export type EntornoControlCodigo = {
  /** El código pintado en este render. */
  codigo: string;
  longitud: number;
  /** La casilla `indice`, o nada si todavía no está montada. */
  casilla: (indice: number) => CasillaCodigo | null | undefined;
  /**
   * Marca, compartida entre renders (un `useRef`), de que el foco lo está moviendo el propio campo. Ese foco llega antes de
   * que React pinte el código nuevo: sin la marca, `enfocada` vería el código viejo y devolvería el foco a la casilla
   * anterior (el segundo dígito se escribía encima del primero). Solo el foco del usuario (clic, Tab) se corrige.
   */
  enfocandoDesdeElCampo: { current: boolean };
  /** El código cambió (solo se llama si es distinto del pintado). */
  alCambiar: (codigo: string) => void;
  /** El cambio llenó todas las casillas. */
  alCompletar?: (codigo: string) => void;
};

/** Teclas que mueven el foco sin escribir, con la casilla a la que apuntan (después se acota con `casillaAlcanzable`). */
function destinoDeTecla(tecla: string, indice: number, longitud: number): number | null {
  const destinos: Record<string, number> = { ArrowLeft: indice - 1, ArrowRight: indice + 1, Home: 0, End: longitud - 1 };
  return tecla in destinos ? destinos[tecla]! : null;
}

/**
 * Lo que hace una tecla en la casilla `indice`: el estado al que lleva o `null` si es del navegador (Tab, atajos con Ctrl).
 * Supr en una casilla vacía no borra la anterior (eso es del Retroceso): deja todo igual.
 */
function estadoTrasTecla(tecla: TeclaCodigo, codigo: string, indice: number, longitud: number): EstadoCodigo | null {
  if (tecla.key === "Backspace") return borrarDigito(codigo, indice, longitud);
  if (tecla.key === "Delete") return indice < codigo.length ? borrarDigito(codigo, indice, longitud) : { codigo, foco: indice };
  const destino = destinoDeTecla(tecla.key, indice, longitud);
  if (destino !== null) return { codigo, foco: casillaAlcanzable(codigo, destino, longitud) };
  const atajo = tecla.ctrlKey || tecla.metaKey || tecla.altKey;
  if (/^[0-9]$/.test(tecla.key) && !atajo) return escribirDigitos(codigo, indice, tecla.key, longitud);
  return null;
}

/**
 * Los manejadores de eventos de las casillas de `CampoCodigo`, sin React ni DOM: el componente crea uno por render y le
 * pasa sus eventos. Cada manejador calcula el estado nuevo con las funciones puras de arriba, avisa del cambio (y de que se
 * completó) y mueve el foco.
 */
export function crearControlCodigo({ codigo, longitud, casilla, enfocandoDesdeElCampo, alCambiar, alCompletar }: EntornoControlCodigo) {
  function enfocar(indice: number) {
    const destino = casilla(indice);
    enfocandoDesdeElCampo.current = true;
    try {
      destino?.focus();
      destino?.select();
    } finally {
      enfocandoDesdeElCampo.current = false;
    }
  }

  function aplicar(siguiente: EstadoCodigo) {
    if (siguiente.codigo !== codigo) {
      alCambiar(siguiente.codigo);
      if (siguiente.codigo.length === longitud) alCompletar?.(siguiente.codigo);
    }
    enfocar(siguiente.foco);
  }

  return {
    /** `onChange`: el autocompletado del código y los teclados que no mandan tecla. */
    cambio(indice: number, valor: string, cursor: number | null) {
      // Un teclado de Android puede borrar sin mandar una tecla útil: el campo vacío es un retroceso.
      if (valor === "") return aplicar(borrarDigito(codigo, indice, longitud));
      aplicar(escribirDigitos(codigo, indice, textoEscrito(valor, codigo.charAt(indice), cursor), longitud));
    },
    /** `onPaste`: el texto pegado se reparte desde la casilla; el navegador no lo escribe. */
    pegado(indice: number, evento: PegadoCodigo) {
      evento.preventDefault();
      aplicar(escribirDigitos(codigo, indice, evento.clipboardData.getData("text"), longitud));
    },
    /**
     * `onKeyDown`. Los dígitos se escriben aquí y no en `onChange`: teclear el mismo dígito que ya tiene la casilla no
     * cambia su valor y React no avisaría, así que el foco no avanzaría.
     */
    tecla(indice: number, evento: TeclaCodigo) {
      const siguiente = estadoTrasTecla(evento, codigo, indice, longitud);
      if (!siguiente) return;
      evento.preventDefault();
      aplicar(siguiente);
    },
    /** `onFocus`: fuera de la primera casilla vacía no se escribe, así que el foco del usuario salta a ella. */
    enfocada(indice: number, objetivo: CasillaCodigo) {
      if (enfocandoDesdeElCampo.current) return;
      const alcanzable = casillaAlcanzable(codigo, indice, longitud);
      if (alcanzable !== indice) enfocar(alcanzable);
      else objetivo.select();
    },
  };
}
