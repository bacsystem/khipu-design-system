"use client";

import { XIcon } from "@phosphor-icons/react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Un valor elegido con su botón para quitarlo (los de `Combobox multiple`). Para una etiqueta que no se quita, usa `Chip` (`patrones/pill-estado`).
 * `<ChipQuitable etiquetaQuitar="Quitar Lima" onQuitar={() => quitar("lima")}>Lima</ChipQuitable>`
 */
export function ChipQuitable({
  children,
  etiquetaQuitar,
  onQuitar,
  disabled,
  renderQuitar,
  className,
  ...props
}: Omit<ComponentProps<"span">, "children"> & {
  children: ReactNode;
  /** Nombre accesible del botón, con el valor que quita («Quitar Lima»). */
  etiquetaQuitar: string;
  onQuitar?: () => void;
  disabled?: boolean;
  /** Para envolver el botón en el de otra primitiva (p. ej. `Combobox.ChipRemove` de base-ui). */
  renderQuitar?: (boton: ReactElement<ComponentProps<"button">>) => ReactNode;
}) {
  const boton = (
    <button
      type="button"
      aria-label={etiquetaQuitar}
      onClick={onQuitar}
      disabled={disabled}
      className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed aria-disabled:cursor-not-allowed"
    >
      <XIcon weight="bold" aria-hidden className="size-3" />
    </button>
  );
  return (
    <span
      {...props}
      className={cn(
        "inline-flex h-6 min-w-0 items-center rounded-full bg-secondary pl-2 text-etiqueta font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <span className="truncate">{children}</span>
      {renderQuitar ? renderQuitar(boton) : boton}
    </span>
  );
}
