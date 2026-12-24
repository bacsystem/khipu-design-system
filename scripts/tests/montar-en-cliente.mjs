import React from "react";

/**
 * Una instancia montada en el cliente (no una hidratación): sin DOM no hay renderer de cliente, así que se llama al componente con los
 * hooks resueltos como React lo hace; en particular `useSyncExternalStore` lee el snapshot del cliente y no el del servidor. Cada llamada a
 * lo devuelto es un render de la misma instancia (`useState` y `useRef` se conservan). Los efectos no se ejecutan: se devuelven, aparte los
 * de layout (antes de pintar) y los pasivos (después).
 * Usa un interno privado de React: si cambia, o el componente pasa a usar otro hook, se arregla solo aquí.
 */
export function instanciaEnCliente(Componente) {
  const internos = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  const ganchos = [];
  return (props) => {
    let i = 0;
    const gancho = (crear) => (ganchos[i] ??= crear()) && ganchos[i++];
    const layout = [];
    const pasivos = [];
    const anterior = internos.H;
    internos.H = {
      useState: (v) => gancho(() => [typeof v === "function" ? v() : v, () => {}]),
      useRef: (v) => gancho(() => ({ current: v })),
      useSyncExternalStore: (_, enCliente) => enCliente(),
      useId: () => "id",
      useLayoutEffect: (f, deps) => layout.push({ f, deps }),
      useEffect: (f, deps) => pasivos.push({ f, deps }),
    };
    try {
      return { salida: Componente(props), layout, pasivos };
    } finally {
      internos.H = anterior;
    }
  };
}

/** El árbol de un primer montaje en el cliente. */
export function montarEnCliente(Componente, props) {
  return instanciaEnCliente(Componente)(props).salida;
}
