"use client";

import { GoogleLogoIcon } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/feedback/skeleton";
import { AYUDA_CAMPO, BOTON_SECUNDARIO } from "@/lib/estilos";
import {
  cargarGoogle,
  intentarBotonGoogle,
  reintentarConservandoFoco,
  type FormaBotonGoogle,
  type TemaBotonGoogle,
  type TextoBotonGoogle,
} from "@/lib/google-identidad";
import { cn } from "@/lib/utils";

/** Textos de `BotonGoogle` (el del botón oficial lo escribe Google según `idioma`): pasa los que quieras traducir, el resto queda en castellano. */
export type TextosBotonGoogle = {
  /** Para lector de pantalla mientras carga el script de Google. */
  cargando: string;
  /** Rótulo del botón deshabilitado que ocupa el lugar del oficial cuando falta `clientId`. */
  noDisponible: string;
  /** Rótulo del botón que vuelve a cargar el script de Google cuando no cargó. */
  reintentar: string;
  /** Mensaje bajo ese botón cuando el script de Google no cargó (red, bloqueador, CSP). */
  errorCarga: string;
  /** Mensaje bajo ese botón cuando falta `clientId`. */
  noConfigurado: string;
};

export const TEXTOS_BOTON_GOOGLE_ES: TextosBotonGoogle = {
  cargando: "Cargando el acceso con Google…",
  noDisponible: "Google no disponible",
  reintentar: "Reintentar con Google",
  errorCarga: "No pudimos cargar el acceso con Google. Revisa tu conexión y reinténtalo, o usa otra forma de ingresar.",
  noConfigurado: "El acceso con Google no está configurado.",
};

type Estado = "cargando" | "listo" | "error";

/**
 * Botón oficial de «Acceder con Google» (Google Identity Services): carga `https://accounts.google.com/gsi/client` una sola
 * vez por página, llama a `google.accounts.id.initialize` con `clientId` y pinta el botón de Google en su contenedor. No se
 * reestiliza (marca de Google): el tema sigue al de la app (claro → `outline`, oscuro → `filled_black`) y `idioma` traduce
 * su texto. `onCredencial(idToken)` recibe el ID token para mandarlo al backend, que es quien lo verifica.
 * Sin `clientId` muestra un botón deshabilitado con un mensaje; si el script no carga, un botón «Reintentar con Google».
 */
export function BotonGoogle({
  clientId,
  onCredencial,
  texto = "continue_with",
  tema,
  forma = "pill",
  idioma,
  onErrorCarga,
  textos: textosParciales,
  className,
}: {
  /** Client ID de OAuth de la app (p. ej. de una variable de entorno pública). Vacío = no configurado. */
  clientId: string | undefined;
  onCredencial: (idToken: string) => void;
  texto?: TextoBotonGoogle;
  /** Fuerza el tema del botón; por defecto sigue a `next-themes`. */
  tema?: TemaBotonGoogle;
  forma?: FormaBotonGoogle;
  /** Idioma del texto del botón (`"es"`, `"en"`…); sin él, el del navegador. */
  idioma?: string;
  /** Avisa que el script no cargó, p. ej. para registrarlo (sin datos del usuario). */
  onErrorCarga?: (error: Error) => void;
  textos?: Partial<TextosBotonGoogle>;
  className?: string;
}) {
  const textos = { ...TEXTOS_BOTON_GOOGLE_ES, ...textosParciales };
  const { resolvedTheme } = useTheme();
  const temaBoton: TemaBotonGoogle = tema ?? (resolvedTheme === "dark" ? "oscuro" : "claro");
  const marco = useRef<HTMLDivElement>(null);
  const contenedor = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<Estado>("cargando");
  // Cada «Reintentar» vuelve a correr el efecto: el cargador no guarda el fallo, así que descarga el script otra vez.
  const [intento, setIntento] = useState(0);
  // `initialize` es global a la página y se repite al cambiar el tema, el texto o el idioma; cambiar `onCredencial` no
  // vuelve a montar nada: el callback lee siempre la última función recibida.
  const credencial = useRef(onCredencial);
  const errorCarga = useRef(onErrorCarga);
  useEffect(() => {
    credencial.current = onCredencial;
    errorCarga.current = onErrorCarga;
  });

  useEffect(() => {
    if (!clientId) return;
    return intentarBotonGoogle({
      cargar: cargarGoogle,
      contenedor: () => contenedor.current,
      ancho: () => marco.current?.offsetWidth ?? 0,
      opciones: { clientId, texto, tema: temaBoton, forma, idioma, onCredencial: (idToken) => credencial.current(idToken) },
      alListo: () => setEstado("listo"),
      alError: (error) => {
        setEstado("error");
        errorCarga.current?.(error);
      },
    });
  }, [clientId, texto, temaBoton, forma, idioma, intento]);

  function reintentar() {
    reintentarConservandoFoco(marco.current, () => {
      setEstado("cargando");
      setIntento((n) => n + 1);
    });
  }

  const mensaje = !clientId ? textos.noConfigurado : estado === "error" ? textos.errorCarga : null;

  // El contenedor de GIS queda montado (oculto) también con un mensaje: si no, un intento posterior no tendría dónde pintar.
  return (
    // `tabIndex={-1}`: recibe el foco al reintentar (el botón de reintento se desmonta), sin entrar en el orden de Tab.
    <div ref={marco} tabIndex={-1} className={cn("grid w-full max-w-100 gap-1.5 outline-none", className)}>
      {mensaje ? (
        <>
          <button
            type="button"
            disabled={!clientId}
            onClick={clientId ? reintentar : undefined}
            className={cn(BOTON_SECUNDARIO, "w-full")}
          >
            <GoogleLogoIcon weight="bold" className="size-4" aria-hidden="true" />
            {clientId ? textos.reintentar : textos.noDisponible}
          </button>
          <p role="status" className={AYUDA_CAMPO}>
            {mensaje}
          </p>
        </>
      ) : null}
      <div className={cn("relative min-h-10", mensaje && "hidden")} aria-busy={!mensaje && estado === "cargando"}>
        {!mensaje && estado === "cargando" ? (
          <Skeleton className={cn("absolute inset-0", forma === "pill" ? "rounded-full" : "rounded-md")} />
        ) : null}
        <div ref={contenedor} className="w-full" />
      </div>
      {/* Siempre montada y fuera del bloque oculto: ya está en el árbol de accesibilidad (vacía) cuando se pulsa «Reintentar»,
          y el lector de pantalla anuncia el cambio a «Cargando…». Dentro de un `hidden` aparecería ya llena y no se anunciaría. */}
      <span role="status" className="sr-only">
        {!mensaje && estado === "cargando" ? textos.cargando : null}
      </span>
    </div>
  );
}
