"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Desde qué ancho de la tarjeta se ve una columna secundaria (#889, prioridad de columnas). Se mide el contenedor de la tabla (container query `tabla`), no la ventana: la misma
 * tabla en una tarjeta angosta, junto a un panel o en un teléfono, esconde primero lo secundario y deja a la vista la columna principal y la de acciones.
 *
 * - `sm`: desde 30rem (480 px de tabla) · `md`: desde 40rem · `lg`: desde 50rem · `xl`: desde 60rem.
 */
type VisibleDesde = "sm" | "md" | "lg" | "xl"

// Clases literales (no armadas con `${}`) para que Tailwind las genere al escanear el paquete.
const COLUMNA_VISIBLE_DESDE: Record<VisibleDesde, string> = {
  sm: "hidden @min-[30rem]/tabla:table-cell",
  md: "hidden @min-[40rem]/tabla:table-cell",
  lg: "hidden @min-[50rem]/tabla:table-cell",
  xl: "hidden @min-[60rem]/tabla:table-cell",
}

const PLEGADO_HASTA: Record<VisibleDesde, string> = {
  sm: "@min-[30rem]/tabla:hidden",
  md: "@min-[40rem]/tabla:hidden",
  lg: "@min-[50rem]/tabla:hidden",
  xl: "@min-[60rem]/tabla:hidden",
}

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="@container/tabla relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-separate border-spacing-x-0 border-spacing-y-[3px] text-cuerpo", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "font-medium",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "group/fila",
        className
      )}
      {...props}
    />
  )
}

/** `visibleDesde`: columna secundaria, oculta en una tabla más angosta que ese ancho (ver `VisibleDesde`). Va igual en su `TableHead` y en cada `TableCell` de la columna. */
type PropsColumna = { visibleDesde?: VisibleDesde }

function TableHead({ className, visibleDesde, ...props }: React.ComponentProps<"th"> & PropsColumna) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-8 px-3 text-left align-middle font-medium whitespace-nowrap text-texto-terciario [&:has([role=checkbox])]:pr-0",
        visibleDesde && COLUMNA_VISIBLE_DESDE[visibleDesde],
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, visibleDesde, ...props }: React.ComponentProps<"td"> & PropsColumna) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "bg-secondary px-3 py-2 align-middle whitespace-nowrap transition-colors duration-(--duracion-rapida) first:rounded-l-xl last:rounded-r-xl group-hover/fila:bg-[color-mix(in_srgb,var(--secondary),var(--foreground)_4%)] group-data-[state=selected]/fila:bg-accent group-has-aria-expanded/fila:bg-[color-mix(in_srgb,var(--secondary),var(--foreground)_4%)] [&:has([role=checkbox])]:pr-0",
        visibleDesde && COLUMNA_VISIBLE_DESDE[visibleDesde],
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-control text-muted-foreground", className)}
      {...props}
    />
  )
}

/**
 * Lo que una columna oculta deja de mostrar, dicho dentro de otra celda (normalmente la principal) solo mientras esa columna no se ve: con `desde` igual al `visibleDesde` de la
 * columna, el dato está siempre en un solo lugar. Por ejemplo, el estado bajo el número del comprobante en un teléfono.
 */
function DatoPlegado({ desde, className, ...props }: React.ComponentProps<"span"> & { desde: VisibleDesde }) {
  return <span data-slot="dato-plegado" className={cn("mt-1 block", PLEGADO_HASTA[desde], className)} {...props} />
}

export type { VisibleDesde }

export {
  DatoPlegado,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
