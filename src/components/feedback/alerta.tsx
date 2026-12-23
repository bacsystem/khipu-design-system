import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from "@phosphor-icons/react/dist/ssr";
import { PESO_ICONO, type IconoComponente } from "@/lib/iconos";
import type { ReactNode } from "react";
import { BotonCerrar } from "@/components/ui/boton-cerrar";
import { cn } from "@/lib/utils";

type Tono = "info" | "ok" | "aviso" | "error";

const ESTILOS: Record<Tono, { caja: string; icono: IconoComponente }> = {
  info: { caja: "bg-accent text-accent-foreground", icono: InfoIcon },
  ok: { caja: "bg-success text-success-foreground", icono: CheckCircleIcon },
  aviso: { caja: "bg-warning text-warning-foreground", icono: WarningIcon },
  error: { caja: "bg-destructive-suave text-destructive-texto", icono: WarningCircleIcon },
};

/**
 * Alerta de página o de sección: banda con borde, icono, título opcional, texto y acción a la derecha.
 * Descartable con `onCerrar`; como en `Banner`, el estado de «descartada» lo maneja quien la usa.
 * Para avisos dentro de un diálogo usa `Aviso` (patrones/cabecera-dialogo).
 */
export function Alerta({
  tono = "info",
  titulo,
  children,
  accion,
  onCerrar,
  etiquetaCerrar = "Cerrar aviso",
  icon,
  className,
}: {
  tono?: Tono;
  titulo?: ReactNode;
  children: ReactNode;
  accion?: ReactNode;
  onCerrar?: () => void;
  /** El nombre accesible del botón de cerrar (con `onCerrar`); por defecto «Cerrar aviso». */
  etiquetaCerrar?: string;
  icon?: IconoComponente;
  className?: string;
}) {
  const Icono = icon ?? ESTILOS[tono].icono;
  return (
    <div role={tono === "error" ? "alert" : "status"} className={cn("flex items-start gap-3 rounded-[14px] px-4 py-3", !onCerrar && "flex-wrap", ESTILOS[tono].caja, className)}>
      <Icono weight={PESO_ICONO} className="mt-0.5 size-4 shrink-0" />
      {/* Con X, el texto y la acción saltan de línea dentro de su propia caja: la X se queda arriba a la derecha. Sin X la caja no existe para el diseño (`contents`). */}
      <div className={onCerrar ? "flex min-w-0 flex-1 flex-wrap items-start gap-3" : "contents"}>
        <div className="min-w-0 flex-1 basis-56 text-control leading-relaxed">
          {titulo ? <p className="font-semibold">{titulo}</p> : null}
          <div className={cn(titulo && "mt-0.5 opacity-90")}>{children}</div>
        </div>
        {accion ? <div className="shrink-0 self-center">{accion}</div> : null}
      </div>
      {onCerrar ? <BotonCerrar onClick={onCerrar} etiqueta={etiquetaCerrar} tamano="sm" heredarColor className="self-start" /> : null}
    </div>
  );
}
