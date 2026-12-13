"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

/** Lo que `Campo` le dice a su control: el `id` de la etiqueta, si hay error y los ids de los mensajes que lo describen. */
export type ContextoCampo = {
  id: string;
  invalido: boolean;
  /** Ids (separados por espacio) del error o de la ayuda que `Campo` está mostrando; `undefined` si no muestra ninguno. */
  describidoPor: string | undefined;
};

const Contexto = createContext<ContextoCampo | null>(null);

/** Proveedor que monta `Campo`. Vive aparte para que `campo.tsx` siga siendo un Server Component. */
export function ProveedorCampo({ id, invalido, describidoPor, children }: ContextoCampo & { children: ReactNode }) {
  const valor = useMemo(() => ({ id, invalido, describidoPor }), [id, invalido, describidoPor]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/**
 * Contexto del `Campo` que envuelve al control, o `null` fuera de uno (el control sigue funcionando igual).
 * Para un control propio, mejor `useAtributosCampo`, que ya aplica la regla del `id` y la precedencia.
 */
export function useCampo(): ContextoCampo | null {
  return useContext(Contexto);
}

/** Une listas de ids (cada una con ids separados por espacio) sin repetir ninguno; `undefined` si no queda ninguno. */
export function unirIds(...listas: (string | undefined | null | false)[]): string | undefined {
  const ids = new Set<string>();
  for (const lista of listas) if (lista) for (const id of lista.split(/\s+/)) if (id) ids.add(id);
  return ids.size ? [...ids].join(" ") : undefined;
}

/**
 * Atributos de accesibilidad de un control dentro de un `Campo`. Función pura (la usa `useAtributosCampo`).
 * - Solo aplica el campo si el `id` del control es el de `Campo` (el que apunta su etiqueta): con más de un control dentro, solo el de la etiqueta se enlaza.
 * - Lo que el control recibe por props gana: `invalido` explícito (también `false`) manda sobre el del campo, y los ids de `describidoPor` se concatenan con los del campo sin repetirse.
 */
export function resolverAtributosCampo(
  campo: ContextoCampo | null,
  props: { id?: string; invalido?: boolean; describidoPor?: string },
): { invalido: boolean; "aria-invalid": true | undefined; "aria-describedby": string | undefined } {
  const aplica = campo !== null && props.id !== undefined && props.id === campo.id;
  const invalido = props.invalido ?? (aplica ? campo.invalido : false);
  return {
    invalido,
    "aria-invalid": invalido || undefined,
    "aria-describedby": unirIds(props.describidoPor, aplica ? campo.describidoPor : undefined),
  };
}

/**
 * Hook para los controles: lee el `Campo` que los envuelve y devuelve `invalido`, `aria-invalid` y `aria-describedby` ya resueltos.
 * `const a = useAtributosCampo({ id, invalido, describidoPor }); <input id={id} aria-invalid={a["aria-invalid"]} aria-describedby={a["aria-describedby"]} />`
 */
export function useAtributosCampo(props: { id?: string; invalido?: boolean; describidoPor?: string }) {
  return resolverAtributosCampo(useCampo(), props);
}
