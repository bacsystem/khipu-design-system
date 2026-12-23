import * as React from "react"
import { cn } from "@/lib/utils"

import { Button, buttonVariants } from "@/components/ui/button"
import { CaretLeftIcon, CaretRightIcon, DotsThreeIcon } from "@phosphor-icons/react/dist/ssr";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Paginación"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-0.5", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
  /** No navega ni responde al clic, sale del orden de tabulación y se anuncia deshabilitado (p. ej. «Anterior» en la primera página). */
  deshabilitado?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

/**
 * Número o flecha de página. Con `href` es un `<a>` con el aspecto de un botón; sin él, un botón (para paginar en el cliente con `onClick`).
 * El enlace no pasa por `Button`: base-ui le pondría `role="button"` y el lector anunciaría un botón para algo que navega.
 */
function PaginationLink({
  className,
  isActive,
  deshabilitado = false,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  const variant = isActive ? "outline" : "ghost"
  const enlace = (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      {...props}
      // Sin `href` ni `onClick` no hay forma de activarlo: ni con el puntero ni con Enter.
      {...(deshabilitado && { href: undefined, onClick: undefined, "aria-disabled": true, tabIndex: -1 })}
    />
  )
  const atenuado = deshabilitado && "opacity-50"
  if (props.href != null) {
    // Un `<a>` sin `href` no tiene rol: se le pone para que siga anunciándose como enlace, ahora deshabilitado. El `role` de quien llama manda.
    return React.cloneElement(enlace, { ...(deshabilitado && { role: props.role ?? "link" }), className: cn(buttonVariants({ variant, size, className }), atenuado) })
  }
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(className, atenuado)}
      disabled={deshabilitado}
      nativeButton={false}
      render={enlace}
    />
  )
}

function PaginationPrevious({
  className,
  text = "Anterior",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Ir a la página anterior"
      size="default"
      className={cn("pl-1.5!", className)}
      {...props}
    >
      <CaretLeftIcon weight="bold" data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Siguiente",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Ir a la página siguiente"
      size="default"
      className={cn("pr-1.5!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text}</span>
      <CaretRightIcon weight="bold" data-icon="inline-end" />
    </PaginationLink>
  )
}

/** El «…» entre números de página. El icono es decorativo y `etiqueta` es lo que oye el lector de pantalla. */
function PaginationEllipsis({
  className,
  etiqueta = "Más páginas",
  ...props
}: React.ComponentProps<"span"> & { etiqueta?: string }) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-control items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <DotsThreeIcon weight="bold" aria-hidden />
      <span className="sr-only">{etiqueta}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
