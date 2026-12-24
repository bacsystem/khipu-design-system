import React from "react";

/**
 * El árbol de un montaje en el cliente (no una hidratación): sin DOM no hay renderer de cliente, así que se llama al componente con los
 * hooks resueltos como React lo hace al montar; en particular `useSyncExternalStore` lee el snapshot del cliente y no el del servidor.
 * `ganchos` sustituye los que la prueba quiera observar (p. ej. `useEffect` para ejecutar los efectos).
 * Usa un interno privado de React: si cambia, o el componente pasa a usar otro hook, se arregla solo aquí.
 */
export function montarEnCliente(Componente, props, ganchos = {}) {
  const internos = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const anterior = internos.H;
  internos.H = {
    useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useSyncExternalStore: (_, enCliente) => enCliente(),
    useId: () => "id",
    useRef: (v) => ({ current: v }),
    useEffect: () => {},
    ...ganchos,
  };
  try {
    return Componente(props);
  } finally {
    internos.H = anterior;
  }
}
