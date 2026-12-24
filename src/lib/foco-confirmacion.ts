export type DestinoFoco = "cancelar" | "confirmar" | "disparador" | "externo" | "ninguno";

/**
 * Adónde va el foco en `ConfirmacionEnLinea` tras cada paso. `focoDentro`: el foco sigue en el componente o se perdió en el `body`; si la
 * persona ya lo llevó a otra parte, no se le quita. `montado`: el componente sigue en pantalla. `hayDestinoExterno`: el consumidor dio
 * `focoTrasConfirmar`. Al abrir va siempre a «Cancelar»: un Enter repetido no debe confirmar algo irreversible.
 */
export function destinoFocoConfirmacion(
  evento: "abrir" | "cancelar" | "error" | "exito",
  { focoDentro, montado, hayDestinoExterno }: { focoDentro: boolean; montado: boolean; hayDestinoExterno: boolean },
): DestinoFoco {
  if (evento === "abrir") return "cancelar";
  if (!focoDentro) return "ninguno";
  if (evento === "cancelar") return "disparador";
  if (evento === "error") return "confirmar";
  if (montado) return "disparador";
  return hayDestinoExterno ? "externo" : "ninguno";
}
