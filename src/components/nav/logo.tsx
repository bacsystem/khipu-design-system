import Link from "next/link";
import type { ReactNode } from "react";
import { FOCO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/**
 * Marca del sidebar: icono en caja con gradiente primary → primary-light, nombre y sufijo en primary.
 * `icono` acepta cualquier SVG de 20px (por defecto, un glifo neutro). En el rail (`Shell rail="auto"` plegado) queda solo el icono; el nombre sigue siendo el nombre accesible del enlace.
 */
export function LogoMarca({
  nombre,
  sufijo,
  href = "/",
  icono,
}: {
  nombre: string;
  sufijo?: string;
  href?: string;
  icono?: ReactNode;
}) {
  return (
    <Link href={href} className={cn("group flex min-w-0 items-center gap-2.5 rounded-lg", FOCO)}>
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary-light text-primary-foreground shadow-xs">
        {icono ?? (
          <svg className="size-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 6H20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M8 6V19M12 6V19M16 6V19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <span className="flex min-w-0 items-baseline gap-0.5 rail:sr-only">
        <span className="truncate text-titulo font-bold text-foreground">{nombre}</span>
        {sufijo ? <span className="text-etiqueta font-medium text-muted-foreground">{sufijo}</span> : null}
      </span>
    </Link>
  );
}
