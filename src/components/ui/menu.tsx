"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const Menu = MenuPrimitive.Root;
const MenuTrigger = MenuPrimitive.Trigger;
const MenuGroup = MenuPrimitive.Group;
const MenuRadioGroup = MenuPrimitive.RadioGroup;

function MenuContent({
  className,
  side = "top",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  ...props
}: MenuPrimitive.Popup.Props & Pick<MenuPrimitive.Positioner.Props, "side" | "sideOffset" | "align" | "alignOffset">) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} className="isolate z-50">
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            "min-w-56 rounded-xl bg-popover p-1.5 text-popover-foreground shadow-md ring-1 ring-border outline-none",
            "origin-(--transform-origin) transition-[opacity,transform] duration-(--duracion-rapida) data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

// En colores forzados el fondo de `data-highlighted` se anula: ahí el resaltado es un contorno (#270).
const ITEM =
  "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2 relative flex w-full cursor-pointer data-disabled:cursor-not-allowed items-center gap-2 rounded-lg px-2.5 py-1.5 text-control leading-tight font-medium text-foreground outline-none select-none data-highlighted:bg-accent/70 data-highlighted:text-accent-foreground data-disabled:opacity-50 [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground data-highlighted:[&_svg]:text-accent-foreground";

function MenuItem({ className, variant = "default", ...props }: MenuPrimitive.Item.Props & { variant?: "default" | "destructive" }) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      className={cn(
        ITEM,
        variant === "destructive" &&
          "text-destructive-texto data-highlighted:bg-destructive-suave data-highlighted:text-destructive-texto [&_svg]:text-destructive-texto data-highlighted:[&_svg]:text-destructive-texto",
        className,
      )}
      {...props}
    />
  );
}

function MenuLinkItem({ className, ...props }: MenuPrimitive.LinkItem.Props) {
  return <MenuPrimitive.LinkItem data-slot="menu-link-item" className={cn(ITEM, className)} {...props} />;
}

function MenuRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" className={cn(ITEM, "pr-8", className)} {...props}>
      {children}
      <MenuPrimitive.RadioItemIndicator className="absolute right-2 flex items-center">
        <CheckIcon weight="bold" className="size-3.5 text-foreground" />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

/** Opción que se marca y desmarca sin cerrar el menú (p. ej. columnas visibles): `role="menuitemcheckbox"` con `aria-checked`. */
function MenuCheckboxItem({ className, children, closeOnClick = false, ...props }: MenuPrimitive.CheckboxItem.Props) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="menu-checkbox-item" closeOnClick={closeOnClick} className={cn(ITEM, "pl-8", className)} {...props}>
      <MenuPrimitive.CheckboxItemIndicator className="absolute left-2.5 flex items-center">
        <CheckIcon weight="bold" className="size-3.5 text-foreground" />
      </MenuPrimitive.CheckboxItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

/** Raíz de un submenú. Va dentro de un `MenuContent`; → lo abre y ← o Escape lo cierran. */
const MenuSubmenu = MenuPrimitive.SubmenuRoot;

/** El ítem que abre el submenú: se ve como un `MenuItem`, con fondo mientras está abierto y un caret al final. */
function MenuSubmenuTrigger({ className, children, ...props }: MenuPrimitive.SubmenuTrigger.Props) {
  return (
    <MenuPrimitive.SubmenuTrigger data-slot="menu-submenu-trigger" className={cn(ITEM, "data-popup-open:bg-accent/70 data-popup-open:text-accent-foreground data-popup-open:[&_svg]:text-accent-foreground", className)} {...props}>
      {children}
      <CaretRightIcon aria-hidden className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

/**
 * El panel del submenú: un `MenuContent` que sale al lado del disparador, hacia donde se lee (`inline-end`: en RTL, a la izquierda; base-ui
 * toma la dirección de su `DirectionProvider`). Si no cabe, base-ui lo voltea o lo reubica.
 */
function MenuSubmenuContent({ side = "inline-end", align = "start", sideOffset = 4, alignOffset = -6, ...props }: React.ComponentProps<typeof MenuContent>) {
  return <MenuContent side={side} align={align} sideOffset={sideOffset} alignOffset={alignOffset} {...props} />;
}

function MenuGroupLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-group-label"
      className={cn("px-2 pt-1.5 pb-1 text-etiqueta font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return <MenuPrimitive.Separator data-slot="menu-separator" className={cn("-mx-1 my-1 h-px bg-border/70", className)} {...props} />;
}

export { Menu, MenuTrigger, MenuContent, MenuItem, MenuLinkItem, MenuGroup, MenuGroupLabel, MenuRadioGroup, MenuRadioItem, MenuCheckboxItem, MenuSeparator, MenuSubmenu, MenuSubmenuTrigger, MenuSubmenuContent };
