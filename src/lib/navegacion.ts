import type { MouseEvent } from "react";

/**
 * Clic izquierdo sin modificadores: el enlace navega en cliente (router). Con ⌘/Ctrl/Shift/botón central
 * se deja al navegador abrir el href en otra pestaña o ventana, como con cualquier <a>.
 */
export function esClickSimple(e: MouseEvent): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

/** Qué grupos del sidebar están abiertos, por id de grupo. */
export type GruposAbiertos = Record<string, boolean>;

/** `elegidos`: lo que decidió el usuario (es lo único que se guarda); `porRuta`: lo que abrió la ruta activa (no se guarda). */
export type EstadoGrupos = { elegidos: GruposAbiertos; porRuta: GruposAbiertos };

/** `exclusivo` (modo acordeón): los ids de todos los grupos colapsables; abrir uno, por el usuario o por la ruta, cierra los demás. */
export type AccionGrupos =
  | { tipo: "recordado"; guardado: GruposAbiertos }
  | { tipo: "ruta"; id: string; exclusivo?: readonly string[] }
  | { tipo: "alternar"; id: string; abierto: boolean; exclusivo?: readonly string[] };

/** Todos los `ids` cerrados salvo `id`, abierto. */
const soloAbierto = (ids: readonly string[], id: string): GruposAbiertos => Object.fromEntries(ids.map((otro) => [otro, otro === id]));

export const ESTADO_GRUPOS_INICIAL: EstadoGrupos = { elegidos: {}, porRuta: {} };

export function reducirGrupos(estado: EstadoGrupos, accion: AccionGrupos): EstadoGrupos {
  switch (accion.tipo) {
    case "recordado":
      return { ...estado, elegidos: { ...accion.guardado, ...estado.elegidos } };
    case "ruta":
      if (accion.exclusivo) {
        // Lo abierto por la ruta gana al estado recordado: los demás se cierran en lo elegido, no en `porRuta`.
        const otros = soloAbierto(accion.exclusivo.filter((otro) => otro !== accion.id), accion.id);
        return { elegidos: { ...estado.elegidos, ...otros }, porRuta: { [accion.id]: true } };
      }
      return { ...estado, porRuta: { ...estado.porRuta, [accion.id]: true } };
    case "alternar": {
      // En acordeón se decide sobre todos: abrir deja solo ese; cerrar los cierra todos (el estado podía traer varios abiertos aunque se viera uno).
      if (accion.exclusivo) {
        const elegidos = accion.abierto ? Object.fromEntries(accion.exclusivo.map((otro) => [otro, false])) : soloAbierto(accion.exclusivo, accion.id);
        return { elegidos: { ...estado.elegidos, ...elegidos }, porRuta: {} };
      }
      // Una decisión del usuario manda sobre lo que abrió la ruta.
      const porRuta = { ...estado.porRuta };
      delete porRuta[accion.id];
      return { elegidos: { ...estado.elegidos, [accion.id]: !accion.abierto }, porRuta };
    }
  }
}

/** Si un grupo está abierto: lo abierto por la ruta gana al estado recordado; si nadie lo fijó, `porOmision`. */
export const grupoAbierto = (estado: EstadoGrupos, id: string, porOmision: boolean): boolean => estado.porRuta[id] ?? estado.elegidos[id] ?? porOmision;

/**
 * Lee de `localStorage` el estado recordado de los grupos del sidebar. Nunca lanza: sin almacenamiento (SSR, modo privado,
 * acceso bloqueado), con JSON roto o con valores que no son booleanos devuelve lo que sea válido (o `{}`).
 */
export function leerGruposAbiertos(clave: string): GruposAbiertos {
  try {
    const crudo = localStorage.getItem(clave);
    const dato: unknown = crudo ? JSON.parse(crudo) : null;
    if (typeof dato !== "object" || dato === null || Array.isArray(dato)) return {};
    return Object.fromEntries(Object.entries(dato).filter((par): par is [string, boolean] => typeof par[1] === "boolean"));
  } catch {
    return {};
  }
}

/** Guarda el estado de los grupos del sidebar; si el almacenamiento no está disponible, no hace nada. */
export function guardarGruposAbiertos(clave: string, estado: GruposAbiertos): void {
  try {
    localStorage.setItem(clave, JSON.stringify(estado));
  } catch {
    // Sin almacenamiento el estado vale solo para esta visita.
  }
}

/**
 * Si un ítem de navegación (sidebar o barra inferior) es el de la ruta actual: por prefijo, o por igualdad exacta con `exacto`.
 * Un ítem sin `href` (el «próximamente») nunca está activo.
 */
export function itemActivo(item: { href?: string; exacto?: boolean }, pathname: string): boolean {
  if (!item.href) return false;
  return item.exacto ? pathname === item.href : pathname.startsWith(item.href);
}

// ── Pestañas de ruta (`navegacion/tabs-ruta`) ─────────────────────────────────────────────────────────────────────
// Helpers puros y sin `"use client"`: un Server Component puede llamarlos (desde un módulo cliente no se puede llamar una función exportada).

const rutaDe = (href: string) => {
  const ruta = (href.split(/[?#]/)[0] ?? "").trim();
  return ruta.length > 1 ? ruta.replace(/\/+$/, "") : ruta;
};

/**
 * Qué pestaña de ruta corresponde a `pathname`, o -1. Sin `exacto` coincide por **segmento** (`/compras` activa `/compras/ordenes`, no `/comprasx`) y,
 * si coinciden varias (`/compras` y `/compras/ordenes`), gana la de href más largo: nunca hay dos activas. Ignora query y hash del `href` y la barra final.
 * Un `href` que no empieza por `/` (vacío, `?vista=1`, `https://…`) no puede ser la ruta actual y nunca coincide.
 */
export function indiceActivoRuta(items: { href: string; exacto?: boolean }[], pathname: string): number {
  const actual = rutaDe(pathname);
  let mejor = -1;
  let largo = -1;
  items.forEach((item, i) => {
    const base = rutaDe(item.href);
    if (!base.startsWith("/")) return;
    const coincide = actual === base || (!item.exacto && base !== "/" && actual.startsWith(`${base}/`));
    if (coincide && base.length > largo) {
      mejor = i;
      largo = base.length;
    }
  });
  return mejor;
}

/**
 * `scrollLeft` que deja `enlace` centrado en un contenedor desplazable, calculado con rectángulos de pantalla (`getBoundingClientRect`) y el
 * `scrollLeft` actual: no depende del `offsetParent`, que casi nunca es el contenedor. Nunca negativo (el navegador además lo limita al máximo).
 */
export function desplazamientoCentrado(contenedor: { izquierda: number; ancho: number; scrollLeft: number }, enlace: { izquierda: number; ancho: number }): number {
  const posicionEnContenido = contenedor.scrollLeft + (enlace.izquierda - contenedor.izquierda);
  return Math.max(0, posicionEnContenido - (contenedor.ancho - enlace.ancho) / 2);
}

/**
 * Desplaza `contenedor` en horizontal hasta dejar `elemento` centrado, solo si el contenido desborda (sin `scrollIntoView`, que también movería la
 * página en vertical). Es de DOM: llámala desde un efecto, nunca durante el render. Con «reducir movimiento» salta sin animar.
 */
export function centrarEnContenedor(contenedor: HTMLElement, elemento: HTMLElement): void {
  if (contenedor.scrollWidth <= contenedor.clientWidth) return;
  const c = contenedor.getBoundingClientRect();
  const e = elemento.getBoundingClientRect();
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  contenedor.scrollTo({
    left: desplazamientoCentrado({ izquierda: c.left + contenedor.clientLeft, ancho: contenedor.clientWidth, scrollLeft: contenedor.scrollLeft }, { izquierda: e.left, ancho: e.width }),
    behavior: reducido ? "auto" : "smooth",
  });
}

/** Selector de la pestaña activa de `Tabs` (base-ui marca `aria-selected`). */
export const SELECTOR_PESTANA_ACTIVA = '[role="tab"][aria-selected="true"]';

/** Busca dentro de `contenedor` el elemento que cumple `selector` (la pestaña activa) y lo centra con `centrarEnContenedor`; sin él, no hace nada. */
export function centrarActiva(contenedor: HTMLElement, selector: string): void {
  const activa = contenedor.querySelector<HTMLElement>(selector);
  if (activa) centrarEnContenedor(contenedor, activa);
}

// ── Notificaciones (`nav/centro-notificaciones`) ──────────────────────────────────────────────────────────────────

/** Textos de `CentroNotificaciones`: pasa los que quieras traducir (`Partial`), el resto queda en castellano. */
export type TextosNotificaciones = {
  titulo: string;
  /** `aria-label` del botón de la campana. */
  etiquetaBoton: (sinLeer: number) => string;
  /** Subtítulo del panel («3 sin leer»). */
  sinLeer: (sinLeer: number) => string;
  marcarTodas: string;
  vacioTitulo: string;
  vacioDescripcion: string;
  /** Texto solo para lectores de pantalla en cada notificación no leída. */
  marcaSinLeer: string;
  /** Filtro «todas» (solo con `categorias`) y nombre accesible del grupo de filtros. */
  todas: string;
  filtrarPor: string;
};

export const TEXTOS_NOTIFICACIONES_ES: TextosNotificaciones = {
  titulo: "Notificaciones",
  etiquetaBoton: (n) => (n > 0 ? `Notificaciones, ${n} sin leer` : "Notificaciones"),
  sinLeer: (n) => (n > 0 ? `${n} sin leer` : "Todo al día"),
  marcarTodas: "Marcar todas como leídas",
  vacioTitulo: "No hay notificaciones",
  vacioDescripcion: "Cuando haya novedades, aparecerán aquí.",
  marcaSinLeer: "Sin leer",
  todas: "Todas",
  filtrarPor: "Filtrar por categoría",
};

export const etiquetaBotonNotificaciones = (sinLeer: number, textos: TextosNotificaciones = TEXTOS_NOTIFICACIONES_ES) => textos.etiquetaBoton(sinLeer);

/**
 * El `href` solo si es una ruta de la app (`/x`, no `//host`) o `http(s)://host…`; cualquier otra cosa da `undefined`. Rechaza `javascript:`, `data:`,
 * `//host`, `/\host` y todo carácter de control (`[\u0000-\u001F\u007F]`) en cualquier posición: el navegador borra tab, salto de línea y retorno al
 * resolver una URL, así que `/\t/evil.com` llegaría a `https://evil.com` aunque parezca una ruta.
 */
export function hrefNotificacionSeguro(href: string | undefined): string | undefined {
  if (href == null || /[\u0000-\u001F\u007F]/.test(href)) return undefined;
  const limpio = href.trim();
  if (limpio.startsWith("/")) return limpio.startsWith("//") || limpio.startsWith("/\\") ? undefined : limpio;
  return /^https?:\/\/[^\s/?#\\]+/i.test(limpio) ? limpio : undefined;
}

/**
 * Al cerrar un panel plegable (`abierto === false`) con el foco dentro, lo devuelve al disparador: si no, el elemento
 * enfocado queda oculto y el foco cae a `<body>`.
 */
export function devolverFocoAlCerrar(abierto: boolean | undefined, panel: Pick<Node, "contains"> | null, disparador: Pick<HTMLElement, "focus"> | null): void {
  if (abierto === false && panel?.contains(document.activeElement)) disparador?.focus();
}

// ── Índice de secciones (`navegacion/indice-secciones`) ───────────────────────────────────────────────────────────

/** Dónde está una sección ahora: `arriba` es su borde superior respecto a la ventana y `linea`, hasta dónde debe subir para contar como la actual (px). */
export type PosicionSeccion = { id: string; arriba: number; linea: number };

/**
 * La sección que se está leyendo: la última (en el orden recibido, el del documento) cuyo borde superior ya pasó su línea; antes de la
 * primera, la primera. Con la página al final gana la última: una sección corta del final nunca llega a la línea.
 */
export function seccionActiva(posiciones: readonly PosicionSeccion[], alFinal: boolean): string | null {
  if (alFinal) return posiciones.at(-1)?.id ?? null;
  // 1 px de margen: con zoom, el desplazamiento deja el borde en una fracción de píxel por debajo de la línea.
  return posiciones.filter((p) => p.arriba <= p.linea + 1).at(-1)?.id ?? posiciones[0]?.id ?? null;
}

/** Cuánto tiempo sin desplazamiento da por terminado el salto a la sección elegida (ms). */
export const REPOSO_SALTO = 150;

/**
 * Avisa con `alCambiar` de qué sección de `ids` se está leyendo, al desplazar, al cambiar el tamaño de la ventana o del contenido.
 * `elegir(id)` fija la sección a la que se salta: mientras dure ese desplazamiento no se recalcula (las intermedias no parpadean) y,
 * al terminar (o si el usuario lo interrumpe) se vuelve a medir. Con la página al final se queda la elegida, aunque no haya llegado a su
 * línea. Es de DOM: llámala desde un efecto.
 */
export function seguirSecciones(ids: readonly string[], margen: number, alCambiar: (id: string) => void): { elegir: (id: string) => void; detener: () => void } {
  let cuadro = 0;
  let saltando: ReturnType<typeof setTimeout> | undefined;
  let elegida: string | undefined;

  const medir = () => {
    cuadro = 0;
    if (saltando !== undefined) return;
    const posiciones = ids.flatMap((id) => {
      const elemento = document.getElementById(id);
      if (!elemento) return [];
      const linea = Math.max(margen, parseFloat(window.getComputedStyle(elemento).scrollMarginTop) || 0);
      return [{ id, arriba: elemento.getBoundingClientRect().top, linea }];
    });
    const alFinal = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
    if (!alFinal) elegida = undefined;
    const id = elegida ?? seccionActiva(posiciones, alFinal);
    if (id !== null) alCambiar(id);
  };
  const pedir = () => {
    cuadro ||= window.requestAnimationFrame(medir);
  };
  const esperarReposo = () => {
    clearTimeout(saltando);
    saltando = setTimeout(() => {
      saltando = undefined;
      pedir();
    }, REPOSO_SALTO);
  };
  const alDesplazar = () => {
    if (saltando !== undefined) esperarReposo();
    else pedir();
  };

  // En captura: también el desplazamiento de un contenedor propio, que no burbujea.
  window.addEventListener("scroll", alDesplazar, { capture: true, passive: true });
  window.addEventListener("resize", pedir);
  // Contenido que llega tarde o se despliega mueve las secciones sin que nadie desplace.
  const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(pedir);
  observador?.observe(document.body);
  pedir();

  return {
    elegir: (id) => {
      elegida = id;
      esperarReposo();
      alCambiar(id);
    },
    detener: () => {
      window.removeEventListener("scroll", alDesplazar, { capture: true });
      window.removeEventListener("resize", pedir);
      observador?.disconnect();
      clearTimeout(saltando);
      if (cuadro) window.cancelAnimationFrame(cuadro);
    },
  };
}

/**
 * Lleva la sección a la vista y le pasa el foco, para que el teclado y el lector de pantalla sigan desde ahí. Con «reducir movimiento»
 * salta sin animar. Respeta el `scroll-margin-top` que la sección ya tenga; sin él usa `margen` (la barra superior pegajosa).
 */
export function saltarASeccion(elemento: HTMLElement, margen: number): void {
  if (!(parseFloat(window.getComputedStyle(elemento).scrollMarginTop) > 0)) elemento.style.scrollMarginTop = `${margen}px`;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  elemento.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
  if (!elemento.hasAttribute("tabindex")) elemento.setAttribute("tabindex", "-1");
  elemento.focus({ preventScroll: true });
}
