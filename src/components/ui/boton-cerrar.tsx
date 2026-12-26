import { XIcon } from "@phosphor-icons/react/dist/ssr";
import type { ComponentProps } from "react";
import { FOCO, OBJETIVO_TACTIL } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const BASE = `inline-flex shrink-0 items-center justify-center transition-[color,background-color,opacity] duration-(--duracion-rapida) ease-salida ${FOCO} not-disabled:hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60`;
const TAMANOS = { default: "size-control rounded-full [&_svg]:size-4", sm: "rounded p-0.5 [&_svg]:size-3.5" } as const;
const COLOR = { default: "text-texto-terciario not-disabled:hover:text-foreground", sm: "text-muted-foreground/70 not-disabled:hover:text-foreground" } as const;
// En reposo ya va al 70 %: deshabilitado baja al 40 % para que se note.
const COLOR_HEREDADO = "text-current opacity-70 not-disabled:hover:bg-transparent not-disabled:hover:opacity-100 disabled:opacity-40";

/**
 * El aspecto que la X de `Dialog` y `Sheet` ya tenía (el de `Button` fantasma: hover apagado y se hunde al pulsar).
 *
 * @internal Lo usan `Dialog` y `Sheet`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `BotonCerrar`.
 */
export const CERRAR_DE_VENTANA =
  "border border-transparent bg-clip-padding transition-[color,background-color,transform] not-disabled:hover:bg-muted dark:not-disabled:hover:bg-muted/50 motion-safe:active:scale-[0.98]";

/**
 * La X de cerrar del kit. Es un `<button>` (`type="button"`) que recibe el resto de sus props y la `ref`, así que también sirve en el
 * `render` de base-ui: `<DialogPrimitive.Close render={<BotonCerrar etiqueta="Cerrar" />} />`. Su área táctil llega a 44 px.
 */
export function BotonCerrar({
  etiqueta = "Cerrar",
  tamano = "default",
  heredarColor = false,
  className,
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  /** Nombre accesible (`aria-label`). Por defecto «Cerrar». */
  etiqueta?: string;
  /** `default`: 32 px, para la esquina de un diálogo o un panel. `sm`: 18 px, dentro de una banda (popover, toast, banner, alerta), sin cambiar la altura de la fila. */
  tamano?: keyof typeof TAMANOS;
  /** Toma el color del texto que lo rodea, para una banda con tono (`Banner`, `Alerta`). */
  heredarColor?: boolean;
}) {
  return (
    // `OBJETIVO_TACTIL` va primero: trae `relative` y el `absolute` de quien lo usa tiene que ganarle.
    <button type="button" data-slot="boton-cerrar" aria-label={etiqueta} {...props} className={cn(OBJETIVO_TACTIL, BASE, TAMANOS[tamano], heredarColor ? COLOR_HEREDADO : COLOR[tamano], className)}>
      <XIcon weight="bold" aria-hidden />
    </button>
  );
}
