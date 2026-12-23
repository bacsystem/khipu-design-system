"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

/** Lo que `GrupoEntrada` le dice a un control: si es el principal o una acción, y qué adornos lo describen. */
export type ContextoGrupoEntrada = {
  /** Dónde está el control: el principal o una acción. */
  parte: "control" | "accion";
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
 */
export function useGrupoEntrada(): ContextoGrupoEntrada | null {
  return useContext(Contexto);
}
