import type { ReactNode } from "react";
import { AYUDA_CAMPO, ETIQUETA_CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { ProveedorCampo } from "@/components/formularios/campo-contexto";

/**
 * Campo compuesto: etiqueta + control + ayuda (mono) o error (rojo). El control se pasa como `children` con el `id` indicado.
 * `<Campo id="serie" etiqueta="Serie" ayuda="4 caracteres"><Entrada id="serie" … /></Campo>`
 * Con `opcional` añade «(opcional)» junto a la etiqueta; `textoOpcional` lo traduce.
 * Enlaza el control con su mensaje: el control con ese mismo `id` recibe `aria-invalid` (con `error`) y `aria-describedby` (el error o la ayuda que se muestra);
 * los controles del kit lo leen solos y uno propio usa `useAtributosCampo` (`formularios/campo-contexto`).
 */
export function Campo({
  id,
  etiqueta,
  ayuda,
  error,
  opcional,
  textoOpcional = "(opcional)",
  children,
  className,
}: {
  id: string;
  etiqueta: ReactNode;
  ayuda?: ReactNode;
  error?: ReactNode;
  opcional?: boolean;
  /** Texto que acompaña a la etiqueta con `opcional`, para traducirlo (por defecto «(opcional)»). */
  textoOpcional?: string;
  children: ReactNode;
  className?: string;
}) {
  const idMensaje = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={id} id={`${id}-etiqueta`} className={cn(ETIQUETA_CAMPO, "flex items-center gap-1.5")}>
        {etiqueta}
        {opcional ? <span className="text-etiqueta font-normal text-muted-foreground">{textoOpcional}</span> : null}
      </label>
      <ProveedorCampo id={id} invalido={!!error} describidoPor={idMensaje}>
        {children}
      </ProveedorCampo>
      {error ? (
        <p id={idMensaje} role="alert" className="text-control text-destructive">
          {error}
        </p>
      ) : ayuda ? (
        <p id={idMensaje} className={AYUDA_CAMPO}>
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}

export { AreaTexto, Entrada } from "@/components/formularios/entrada";

/** Rejilla de campos: 1 columna en móvil, N en desktop. */
export function Formulario({ columnas = 2, children, className, ...props }: React.ComponentProps<"form"> & { columnas?: 1 | 2 | 3 }) {
  return (
    <form className={cn("grid grid-cols-1 gap-4", columnas === 2 && "md:grid-cols-2", columnas === 3 && "md:grid-cols-3", className)} {...props}>
      {children}
    </form>
  );
}
