"use client";

import { useId } from "react";
import { DotsThreeIcon } from "@phosphor-icons/react";
import type { IconoComponente } from "@/lib/iconos";
import { Menu, MenuContent, MenuItem, MenuLinkItem, MenuSeparator, MenuSubmenu, MenuSubmenuContent, MenuSubmenuTrigger, MenuTrigger } from "@/components/ui/menu";
import { OBJETIVO_TACTIL } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export type AccionFila = {
  label: string;
  icon?: IconoComponente;
  href?: string;
  onClick?: () => void;
  destructiva?: boolean;
  disabled?: boolean;
  title?: string;
  /** Por qué la acción está deshabilitada: texto visible bajo el ítem, enlazado con `aria-describedby`. Un `title` no sirve en un ítem deshabilitado: no recibe puntero (`pointer-events-none`) y en el móvil no hay hover. Con teclado el ítem sí recibe foco (base-ui usa `focusableWhenDisabled`), y ahí `aria-describedby` anuncia la ayuda. */
  ayuda?: string;
  /** Pinta un separador antes de esta acción. */
  separador?: boolean;
  /**
   * Acciones de un submenú. Con al menos una, el ítem abre un submenú y se ignoran `href`, `onClick` y `destructiva` (la destructiva es la
   * acción de dentro, no el disparador). `[]` es una acción normal. Usa un solo nivel: en un móvil, más no se puede manejar.
   */
  hijos?: AccionFila[];
};

/**
 * Qué se pinta para una acción.
 *
 * @internal Lo usa `MenuAcciones`, y se exporta para probarla. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `MenuAcciones`.
 */
export function tipoAccion(a: AccionFila): "submenu" | "enlace" | "boton" {
  if (a.hijos?.length) return "submenu";
  return a.href ? "enlace" : "boton";
}

/** Texto de ayuda de una acción deshabilitada, fuera del ítem para que no herede su opacidad y se lea con contraste normal. */
export function AyudaAccion({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} aria-hidden="true" className="-mt-0.5 px-2.5 pb-1.5 text-etiqueta text-muted-foreground">
      {children}
    </p>
  );
}

function ItemAccion({ accion: a }: { accion: AccionFila }) {
  const idAyuda = useId();
  const Icono = a.icon;
  const tipo = tipoAccion(a);
  const contenido = (
    <>
      {Icono ? <Icono /> : null}
      {a.label}
    </>
  );
  return (
    <>
      {a.separador ? <MenuSeparator /> : null}
      {tipo === "submenu" ? (
        <MenuSubmenu>
          <MenuSubmenuTrigger disabled={a.disabled} title={a.title} aria-describedby={a.ayuda ? idAyuda : undefined}>
            {contenido}
          </MenuSubmenuTrigger>
          <MenuSubmenuContent className="min-w-44">
            <ItemsAccion acciones={a.hijos ?? []} />
          </MenuSubmenuContent>
        </MenuSubmenu>
      ) : tipo === "enlace" ? (
        <MenuLinkItem href={a.href} title={a.title}>
          {contenido}
        </MenuLinkItem>
      ) : (
        <MenuItem
          variant={a.destructiva ? "destructive" : "default"}
          disabled={a.disabled}
          title={a.title}
          aria-describedby={a.ayuda ? idAyuda : undefined}
          onClick={a.onClick}
        >
          {contenido}
        </MenuItem>
      )}
      {a.ayuda ? <AyudaAccion id={idAyuda}>{a.ayuda}</AyudaAccion> : null}
    </>
  );
}

function ItemsAccion({ acciones }: { acciones: AccionFila[] }) {
  return acciones.map((a) => (
    <span key={a.label} className="contents">
      <ItemAccion accion={a} />
    </span>
  ));
}

/** Botón "⋯" de fila que abre un menú con las acciones secundarias (ver, duplicar, descargar, eliminar…). */
export function MenuAcciones({ acciones, etiqueta = "Más acciones", className }: { acciones: AccionFila[]; etiqueta?: string; className?: string }) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={etiqueta}
        title={etiqueta}
        className={cn(
          OBJETIVO_TACTIL,
          "flex size-control items-center justify-center rounded-lg text-muted-foreground/70 transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring data-popup-open:bg-secondary data-popup-open:text-foreground",
          className,
        )}
      >
        <DotsThreeIcon weight="bold" className="size-4" />
      </MenuTrigger>
      <MenuContent side="bottom" align="end" className="min-w-44">
        <ItemsAccion acciones={acciones} />
      </MenuContent>
    </Menu>
  );
}
