/**
 * Google Identity Services (GIS) para `BotonGoogle` (`patrones/boton-google`): carga del script una sola vez y montaje del
 * botón oficial. Sin React y con el documento y la ventana inyectados, para probarlo con un `window.google` falso.
 * Los tipos son locales a propósito: este archivo se copia a apps que quizá ya tienen `@types/google.accounts`, y un
 * `declare global` chocaría con ellos.
 */

/**
 * URL oficial del cliente de GIS. La CSP de la app debe permitirla en `script-src`, y además `https://accounts.google.com/gsi/`
 * en `frame-src` y `connect-src` y `https://accounts.google.com/gsi/style` en `style-src`. Sin FedCM el botón responde
 * desde una ventana emergente: si la app envía `Cross-Origin-Opener-Policy`, debe ser `same-origin-allow-popups`.
 */
export const URL_SCRIPT_GOOGLE = "https://accounts.google.com/gsi/client";

/** Si el script no responde en este tiempo (red lenta o bloqueado sin evento de error), se da por fallido. */
export const ESPERA_MAXIMA_GOOGLE_MS = 10_000;

/** Ancho del botón oficial en píxeles: GIS no acepta más de 400 y por debajo de 200 corta su texto. */
export const ANCHO_MINIMO_BOTON_GOOGLE = 200;
export const ANCHO_MAXIMO_BOTON_GOOGLE = 400;

export type TextoBotonGoogle = "signin_with" | "signup_with" | "continue_with";
export type TemaBotonGoogle = "claro" | "oscuro";
export type FormaBotonGoogle = "pill" | "rectangular";

/** Lo que GIS entrega al `callback` de `initialize`: `credential` es el ID token (JWT) que el backend verifica. */
type RespuestaCredencial = { credential?: unknown };

/** La parte de `google.accounts.id` que se usa. */
export type GoogleAccountsId = {
  initialize: (config: { client_id: string; callback: (respuesta: RespuestaCredencial) => void }) => void;
  renderButton: (contenedor: HTMLElement, opciones: Record<string, string | number>) => void;
};

type VentanaConGoogle = { google?: { accounts?: { id?: GoogleAccountsId } } };

/** El `google.accounts.id` de la ventana, o `null` si GIS todavía no está. */
export function googleAccountsId(ventana: unknown): GoogleAccountsId | null {
  const id = (ventana as VentanaConGoogle | null | undefined)?.google?.accounts?.id;
  return id && typeof id.initialize === "function" && typeof id.renderButton === "function" ? id : null;
}

/**
 * Crea un cargador de GIS para un documento y su ventana. La promesa se comparte: diez botones en la página ponen un solo
 * `<script>`, y si ya hay uno con la misma URL (lo puso la app) se reutiliza. Si falla, se olvida la promesa y se quita la
 * etiqueta que puso el cargador, para que un intento posterior vuelva a cargar en vez de heredar el fallo. La de la app se
 * deja hasta el siguiente intento, que la reemplaza por una nueva: un `<script>` que ya terminó no vuelve a descargarse ni a
 * disparar `load`/`error`, así que reutilizarla solo esperaría hasta agotar el tiempo.
 */
export function crearCargadorGoogle(documento: Document, ventana: unknown, esperaMaximaMs = ESPERA_MAXIMA_GOOGLE_MS) {
  let pendiente: Promise<GoogleAccountsId> | null = null;
  let fallidoDeLaApp: HTMLScriptElement | null = null;

  return function cargar(): Promise<GoogleAccountsId> {
    const listo = googleAccountsId(ventana);
    if (listo) return Promise.resolve(listo);
    if (pendiente) return pendiente;

    const previo = documento.querySelector<HTMLScriptElement>(`script[src="${URL_SCRIPT_GOOGLE}"]`);
    if (previo && previo === fallidoDeLaApp) previo.remove();
    const existente = previo === fallidoDeLaApp ? null : previo;
    fallidoDeLaApp = null;
    const script = existente ?? documento.createElement("script");
    pendiente = new Promise<GoogleAccountsId>((resolver, rechazar) => {
      const temporizador = setTimeout(() => fallar(new Error("google_tiempo_agotado")), esperaMaximaMs);
      function terminar() {
        clearTimeout(temporizador);
        script.removeEventListener("load", alCargar);
        script.removeEventListener("error", alFallar);
      }
      function fallar(error: Error) {
        terminar();
        pendiente = null;
        if (existente) fallidoDeLaApp = existente;
        else script.remove();
        rechazar(error);
      }
      function alCargar() {
        const id = googleAccountsId(ventana);
        if (!id) return fallar(new Error("google_sin_api"));
        terminar();
        resolver(id);
      }
      function alFallar() {
        fallar(new Error("google_no_cargo"));
      }
      script.addEventListener("load", alCargar);
      script.addEventListener("error", alFallar);
    });

    if (!existente) {
      script.src = URL_SCRIPT_GOOGLE;
      script.async = true;
      script.defer = true;
      documento.head.appendChild(script);
    }
    return pendiente;
  };
}

let cargadorDelNavegador: (() => Promise<GoogleAccountsId>) | null = null;

/** Carga GIS en el navegador (un solo cargador por página). Solo en cliente: en el servidor no hay `document`. */
export function cargarGoogle(): Promise<GoogleAccountsId> {
  cargadorDelNavegador ??= crearCargadorGoogle(document, window);
  return cargadorDelNavegador();
}

/** Ancho que se pide a GIS: el del contenedor, dentro de 200–400 px (en un móvil de 360 px ocupa el ancho disponible). */
export function anchoBotonGoogle(anchoContenedor: number): number {
  const ancho = Math.floor(anchoContenedor) || ANCHO_MAXIMO_BOTON_GOOGLE;
  return Math.min(ANCHO_MAXIMO_BOTON_GOOGLE, Math.max(ANCHO_MINIMO_BOTON_GOOGLE, ancho));
}

export type OpcionesBotonGoogle = {
  clientId: string;
  texto: TextoBotonGoogle;
  tema: TemaBotonGoogle;
  forma: FormaBotonGoogle;
  ancho: number;
  /** Idioma del texto del botón (lo escribe Google: «Continuar con Google»); sin él, el del navegador. */
  idioma?: string;
  /** Recibe el ID token. Nunca se registra: es una credencial. */
  onCredencial: (idToken: string) => void;
};

/**
 * Inicializa GIS con el `client_id` y pinta el botón oficial en `contenedor`, vaciándolo antes (cambiar el tema vuelve a
 * pintarlo). El aspecto es el de Google: solo se eligen sus opciones (claro = `outline`, oscuro = `filled_black`), nunca
 * se reestiliza. `initialize` es global a la página: el último botón montado decide el `callback`.
 */
export function montarBotonGoogle(id: GoogleAccountsId, contenedor: HTMLElement, opciones: OpcionesBotonGoogle): void {
  id.initialize({
    client_id: opciones.clientId,
    callback: (respuesta) => {
      if (typeof respuesta.credential === "string" && respuesta.credential) opciones.onCredencial(respuesta.credential);
    },
  });
  contenedor.replaceChildren();
  id.renderButton(contenedor, {
    type: "standard",
    theme: opciones.tema === "oscuro" ? "filled_black" : "outline",
    size: "large",
    text: opciones.texto,
    shape: opciones.forma,
    logo_alignment: "left",
    width: opciones.ancho,
    ...(opciones.idioma ? { locale: opciones.idioma } : {}),
  });
}

/**
 * «Reintentar»: lleva el foco al marco del botón (siempre montado, `tabIndex={-1}`) antes de repetir el intento. El botón
 * de reintento se desmonta al volver a cargando y, sin esto, el foco del teclado caería al `<body>`; desde el marco, Tab
 * sigue al botón oficial (o al de reintento, si vuelve a fallar).
 */
export function reintentarConservandoFoco(marco: { focus: (opciones?: FocusOptions) => void } | null, reintentar: () => void): void {
  marco?.focus({ preventScroll: true });
  reintentar();
}

export type MontajeBotonGoogle = {
  /** El cargador de GIS (`cargarGoogle` en el navegador; uno falso en las pruebas). */
  cargar: () => Promise<GoogleAccountsId>;
  /** Donde GIS pinta el botón. El componente lo deja montado en todos sus estados: si faltara, el intento falla. */
  contenedor: () => HTMLElement | null;
  /** Ancho disponible en píxeles, medido en un elemento visible (el contenedor está oculto mientras hay un mensaje). */
  ancho: () => number;
  opciones: Omit<OpcionesBotonGoogle, "ancho">;
  alListo: () => void;
  alError: (error: Error) => void;
};

/**
 * Un intento de mostrar el botón: carga GIS, lo pinta y avisa `alListo`, o avisa `alError` si el script no cargó, no hay
 * contenedor o GIS falló al pintar. Nunca termina sin avisar, así el botón no queda cargando ni en un error viejo. Devuelve
 * la cancelación: tras llamarla no se avisa nada (el efecto la llama al desmontarse o al cambiar las opciones).
 */
export function intentarBotonGoogle({ cargar, contenedor, ancho, opciones, alListo, alError }: MontajeBotonGoogle): () => void {
  let vigente = true;
  cargar().then(
    (id) => {
      if (!vigente) return;
      const destino = contenedor();
      if (!destino) return alError(new Error("google_sin_contenedor"));
      try {
        montarBotonGoogle(id, destino, { ...opciones, ancho: anchoBotonGoogle(ancho()) });
      } catch (error) {
        return alError(error instanceof Error ? error : new Error("google_no_pinto"));
      }
      alListo();
    },
    (error: unknown) => {
      if (vigente) alError(error instanceof Error ? error : new Error("google_no_cargo"));
    },
  );
  return () => {
    vigente = false;
  };
}
