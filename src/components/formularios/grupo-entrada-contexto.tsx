"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

/** Lo que `GrupoEntrada` le dice a su control principal: que está dentro de la caja y qué adornos lo describen. */
export type ContextoGrupoEntrada = {
  /** Dónde está el control. Las acciones no tienen contexto. */
  parte: "control";
  /** Ids de los adornos de texto que describen el control principal; `undefined` si no hay. */
  describidoPor: string | undefined;
};

const Contexto = createContext<ContextoGrupoEntrada | null>(null);

/** Proveedor que monta `GrupoEntrada`. */
export function ProveedorGrupoEntrada({ parte, describidoPor, children }: ContextoGrupoEntrada & { children: ReactNode }) {
  const valor = useMemo(() => ({ parte, describidoPor }), [parte, describidoPor]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/**
 * Contexto del `GrupoEntrada` que envuelve al control, o `null` fuera de uno (el control se comporta como siempre).
 * Para un control propio, como `useAtributosCampo`.
 * El contexto atraviesa portales: un control propio no debe cambiar su forma por estar en un grupo salvo como control principal;
 * para compactar algo dentro de una acción, usa CSS sobre el hijo directo.
 */
export function useGrupoEntrada(): ContextoGrupoEntrada | null {
  return useContext(Contexto);
}
