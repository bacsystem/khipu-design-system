import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { TARJETA_ELEVABLE } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/** El `::after` del enlace cubre la tarjeta: se hace clic en cualquier punto y el anillo de foco la rodea entera. */
const ENLACE =
  "outline-none after:absolute after:-inset-px after:rounded-xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-ring/50 focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background";
/** Los controles de dentro van por encima de ese `::after`; el resto del contenido queda debajo y también lleva al enlace. */
const CONTROLES_ENCIMA = "[&_:is(a,button,input,select,textarea,label,summary,[role],[tabindex])]:relative [&_:is(a,button,input,select,textarea,label,summary,[role],[tabindex])]:z-10";

type Destino =
  /** `href`: un `<a>`. */
  | { href: string; render?: ReactElement<Record<string, unknown>> }
  /** `render={<Link href="/modulos" />}`: el enlace del router de la app. */
  | { href?: string; render: ReactElement<Record<string, unknown>> };

export type PropsTarjetaEnlace = Omit<ComponentProps<"div">, "title"> &
  Destino & {
    /** El texto del enlace: es su nombre accesible. */
    titulo: ReactNode;
    descripcion?: ReactNode;
    /** Icono ya armado (`<FileIcon />`): así se puede pasar desde un Server Component. */
    icono?: ReactNode;
    /** Controles propios de la tarjeta (un botón, otro enlace): funcionan por encima del enlace principal. */
    accion?: ReactNode;
    /** Nivel del encabezado del título, según dónde esté la tarjeta. Por defecto 3. */
    nivel?: 2 | 3 | 4;
  };

/**
 * Tarjeta clicable entera sin anidar controles dentro del enlace («stretched link»): el enlace es el título y su área se estira hasta
 * cubrir la tarjeta. Un solo tabulador para llegar a ella; los controles de `accion` y `children` tienen el suyo y van después.
 * El texto de la tarjeta no se puede seleccionar con el ratón, porque el área del enlace está encima.
 */
export function TarjetaEnlace({ titulo, descripcion, icono, accion, nivel = 3, href, render, children, className, ...props }: PropsTarjetaEnlace) {
  const Titulo = `h${nivel}` as const;
  const enlace = useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">({ className: ENLACE, children: titulo }, href === undefined ? {} : { href }),
  });
  return (
    <div data-slot="tarjeta-enlace" className={cn(TARJETA_ELEVABLE, "relative isolate flex items-start gap-3 p-4", className)} {...props}>
      {icono ? <span className="mt-0.5 shrink-0 text-texto-terciario [&_svg:not([class*='size-'])]:size-5">{icono}</span> : null}
      <div className="min-w-0 flex-1">
        <Titulo className="text-titulo break-words text-foreground">{enlace}</Titulo>
        {descripcion ? <p className="mt-1 text-control leading-relaxed break-words text-muted-foreground">{descripcion}</p> : null}
        {children ? <div className={cn("mt-3", CONTROLES_ENCIMA)}>{children}</div> : null}
        {accion ? <div className={cn("mt-3 flex flex-wrap items-center gap-2", CONTROLES_ENCIMA)}>{accion}</div> : null}
      </div>
    </div>
  );
}
