import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Con un menú o popover abierto, base-ui mete junto al disparador `span` invisibles: guardas de foco
// (`data-base-ui-focus-guard`) y el ancla del portal (`aria-owns`). Los selectores los saltan: sin eso el botón dejaría de
// ser «el primero» o «el último» y cambiaría de forma al abrirlo. Van escritos enteros (sin concatenar) para que Tailwind
// los encuentre al escanear.
const BASE =
  "inline-flex w-fit [&>:not([data-base-ui-focus-guard],[aria-owns])]:rounded-none [&>:focus-visible]:relative [&>:focus-visible]:z-10 [&>:active]:scale-none!";

const ORIENTACION = {
  horizontal:
    "flex-row items-center [&>:not([data-base-ui-focus-guard],[aria-owns]):not(:not([data-base-ui-focus-guard],[aria-owns])~*)]:rounded-l-full [&>:not([data-base-ui-focus-guard],[aria-owns]):not(:has(~:not([data-base-ui-focus-guard],[aria-owns])))]:rounded-r-full [&>:not([data-base-ui-focus-guard],[aria-owns])~:not([data-base-ui-focus-guard],[aria-owns])]:-ml-px",
  vertical:
    "flex-col items-stretch [&>:not([data-base-ui-focus-guard],[aria-owns]):not(:not([data-base-ui-focus-guard],[aria-owns])~*)]:rounded-t-lg [&>:not([data-base-ui-focus-guard],[aria-owns]):not(:has(~:not([data-base-ui-focus-guard],[aria-owns])))]:rounded-b-lg [&>:not([data-base-ui-focus-guard],[aria-owns])~:not([data-base-ui-focus-guard],[aria-owns])]:-mt-px",
} as const;

/**
 * Botones de **acción** unidos con bordes compartidos («Anterior | Hoy | Siguiente»). Para elegir una opción entre varias
 * usa `GrupoBotones`, que es un toggle-group. Los hijos son los botones, directos (un envoltorio entre medias rompe las
 * esquinas): `Button` de `ui/button` o cualquiera con borde o `ring`; dos rellenos sin borde (`BOTON_PRIMARIO`) se verían
 * como uno solo.
 */
export function GrupoAcciones({
  orientacion = "horizontal",
  etiqueta,
  className,
  ...props
}: ComponentProps<"div"> & {
  orientacion?: keyof typeof ORIENTACION;
  /** Nombre accesible del grupo: pásala cuando los textos de los botones no digan sobre qué actúan. */
  etiqueta?: string;
}) {
  return (
    <div
      role="group"
      aria-label={etiqueta}
      data-slot="button-group"
      data-orientation={orientacion}
      className={cn(BASE, ORIENTACION[orientacion], className)}
      {...props}
    />
  );
}
