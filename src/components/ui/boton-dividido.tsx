"use client";

import type { ComponentProps, ReactNode } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { GrupoAcciones } from "@/components/ui/grupo-acciones";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/menu";

/**
 * Acción principal más un botón ▾ que abre un `Menu` con las variantes de esa acción («Emitir» ▾ «Emitir y enviar»,
 * «Guardar borrador»). `menu` son los `MenuItem` / `MenuLinkItem` / `MenuSeparator` de `ui/menu`. El resto de props
 * (`onClick`, `type`, `form`…) van al botón principal; `disabled` bloquea los dos, para que durante un envío tampoco
 * se pueda lanzar la acción desde el menú.
 */
export function BotonDividido({
  menu,
  etiquetaMas = "Más acciones",
  etiqueta,
  variant = "default",
  disabled,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "className" | "size" | "children"> & {
  children: ReactNode;
  /** Ítems del menú del ▾. */
  menu: ReactNode;
  /** Nombre accesible (y `title`) del botón ▾. */
  etiquetaMas?: string;
  /** Nombre accesible del grupo. */
  etiqueta?: string;
  /** Clases del grupo que envuelve a los dos botones. */
  className?: string;
}) {
  return (
    <GrupoAcciones etiqueta={etiqueta} className={className}>
      <Button variant={variant} disabled={disabled} {...props}>
        {children}
      </Button>
      <Menu>
        <MenuTrigger disabled={disabled} render={<Button variant={variant} size="icon" aria-label={etiquetaMas} title={etiquetaMas} />}>
          <CaretDownIcon weight="bold" />
        </MenuTrigger>
        <MenuContent side="bottom" align="end">
          {menu}
        </MenuContent>
      </Menu>
    </GrupoAcciones>
  );
}
