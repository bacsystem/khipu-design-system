"use client";

import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";
import { useRef, type InputHTMLAttributes } from "react";
import { Entrada } from "@/components/formularios/entrada";
import { GrupoEntrada } from "@/components/formularios/grupo-entrada";
import { Button } from "@/components/ui/button";
import { CONTROL_FILTRO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/**
 * Input de búsqueda con icono y botón de limpiar, para filtrar listas/tablas dentro de la página (barra de
 * filtros, `PanelLateral`…). El buscador de la `TopBar` es otra cosa: un disparador deshabilitado que abre
 * `Paleta` (⌘K), no un campo que filtra en el sitio.
 * `variante="filtro"` (por defecto, en una barra) o `"campo"` (dentro de un `Formulario`): las dos miden h-control, como todo control.
 * La variante `"campo"` es una `Entrada` dentro de un `GrupoEntrada`: dentro de un `Campo` con el mismo `id` recibe su error o su ayuda,
 * y el ancho lo da el contenedor. En las dos, `className` y las demás props van al `<input>`.
 * Limpiar devuelve el foco al campo; con `disabled` o `readOnly` no hay botón de limpiar.
 */
export function Buscador({
  id,
  etiqueta,
  valor,
  onCambio,
  placeholder = "Buscar…",
  etiquetaLimpiar = "Limpiar búsqueda",
  variante = "filtro",
  className,
  ...props
}: {
  id?: string;
  /** Nombre accesible del campo. Obligatorio en la práctica salvo que lo envuelvas en un `Campo` (que ya pone
   * su propio `<label htmlFor>`, detectado aquí por la presencia de `id`): un `placeholder` no forma parte del
   * cálculo de nombre accesible de la spec ARIA y no todos los lectores de pantalla lo exponen. Sin `etiqueta`
   * y sin `id`, cae al `placeholder` para no quedar completamente mudo, pero no depende de eso a propósito. */
  etiqueta?: string;
  valor: string;
  onCambio: (v: string) => void;
  placeholder?: string;
  /** Nombre accesible del botón de limpiar, para traducirlo (por defecto «Limpiar búsqueda»). */
  etiquetaLimpiar?: string;
  variante?: "filtro" | "campo";
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "value" | "onChange" | "placeholder" | "className" | "type">) {
  const nombre = etiqueta ?? (id ? undefined : placeholder);
  const campo = useRef<HTMLInputElement>(null);
  const conLimpiar = !!valor && !props.disabled && !props.readOnly;
  // El botón desaparece al limpiar: sin devolver el foco al campo, caería en <body>.
  const limpiar = () => {
    onCambio("");
    campo.current?.focus();
  };
  if (variante === "campo") {
    return (
      <GrupoEntrada
        prefijo={<MagnifyingGlassIcon weight="bold" className="-ms-0.75 size-4 text-muted-foreground/70" />}
        accionFin={
          conLimpiar ? (
            <Button variant="ghost" size="icon-xs" aria-label={etiquetaLimpiar} onClick={limpiar} className="text-muted-foreground/70">
              <XIcon weight="bold" className="size-3.5" />
            </Button>
          ) : null
        }
      >
        <Entrada
          ref={campo}
          id={id}
          type="search"
          aria-label={nombre}
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          placeholder={placeholder}
          className={cn("ps-1.75 placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden", conLimpiar ? "pe-1" : "pe-8", className)}
          {...props}
        />
      </GrupoEntrada>
    );
  }
  return (
    <div className="relative flex h-fit items-center">
      <MagnifyingGlassIcon weight="bold" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground/70" />
      <input
        ref={campo}
        id={id}
        type="search"
        aria-label={nombre}
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        placeholder={placeholder}
        className={cn(
          CONTROL_FILTRO,
          // 16 px hasta `md`: iOS Safari amplía la página al enfocar un campo de menos.
          "w-full pr-8 pl-8 text-campo md:text-control placeholder:text-muted-foreground/70 [&::-webkit-search-cancel-button]:hidden",
          className,
        )}
        {...props}
      />
      {conLimpiar ? (
        <button
          type="button"
          aria-label={etiquetaLimpiar}
          onClick={limpiar}
          className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1 text-muted-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
        >
          <XIcon weight="bold" className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
