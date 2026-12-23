import { cloneElement, isValidElement, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Rellenos plenos con su texto: los mismos pares de `Chip solido`, que `check:contraste` ya mide en las 20 combinaciones.
const TONOS = {
  error: "bg-destructive text-destructive-foreground",
  ok: "bg-success-foreground text-success",
  aviso: "bg-warning-foreground text-warning",
  info: "bg-info-foreground text-info",
  neutro: "bg-foreground text-background",
} as const;

const MAXIMO = 99;

const etiquetaPorDefecto = (cuenta?: number) => (cuenta === undefined ? "Con novedades" : cuenta === 1 ? "1 novedad" : `${cuenta} novedades`);

type PropsHijo = { id?: string; href?: unknown; onClick?: unknown; role?: string; "aria-label"?: string; "aria-labelledby"?: string };

// Roles que admiten nombre. Sin rol, un `div` o un `span` es `generic`, al que ARIA 1.2 prohíbe nombrar.
const ROLES_CON_NOMBRE = new Set(["button", "link", "img", "menuitem", "menuitemcheckbox", "menuitemradio", "tab", "checkbox", "radio", "switch", "option", "combobox", "textbox", "searchbox", "slider", "spinbutton", "treeitem", "gridcell"]);

/**
 * Si a su nombre se le puede sumar la cifra. En una etiqueta HTML: `button`, `a` con `href` o un `role` que admita nombre. En un componente no se
 * sabe qué pinta: cuenta que parezca un control o tenga nombre (`href`, `onClick`, `aria-label`).
 */
function tieneNombre(tipo: unknown, props: PropsHijo) {
  if (typeof tipo === "string") return tipo === "button" || (tipo === "a" && props.href != null) || ROLES_CON_NOMBRE.has(props.role ?? "");
  return props.href != null || props.onClick != null || props["aria-label"] != null;
}

/**
 * Punto o contador superpuesto en la esquina superior derecha de su hijo (un icono, un botón, un avatar). El `Badge` de `ui/badge` es la etiqueta en línea.
 *
 * - `cuenta`: el contador. Solo se pinta desde 1; `0`, negativos, `NaN`, infinitos y `undefined` (aún cargando) no pintan nada. Los decimales se truncan.
 *   Por encima de `max` (99 por defecto) se ve «99+».
 * - `punto`: un punto sin cifra, en lugar del contador: `true`, de 10 px sobresaliendo de la esquina; `"metido"`, de 8 px y 4 px hacia dentro,
 *   para un botón de icono que no puede sobresalir (el hijo tiene que ser del tamaño de un control: sobre un icono suelto lo taparía).
 * - `atributosMarca`: atributos (`data-*`, `title`, `className`…) para la marca visible; `aria-hidden` y `data-slot` no se cambian.
 * - **Nombre accesible:** lo que se ve es decorativo; el texto es `etiqueta(cuenta)` con la cifra real, no «99+» (con `punto`, `etiqueta()`).
 *   Se suma al nombre del hijo con `aria-labelledby` («Notificaciones 3 novedades») si es un `button`, un `a` con `href`, una etiqueta HTML con un
 *   `role` que admita nombre (`img`, `link`, `menuitem`…) o un componente con `href`, `onClick` o `aria-label`. Si no, se lee a continuación
 *   del hijo. `nombrarHijo` fuerza uno u otro (p. ej. `true` en un `<Button type="submit">`, que no se reconoce solo).
 * - **Un componente propio tiene que pasar `id` y `aria-labelledby` al DOM.** Si no los reenvía, la cifra no se anuncia y no hay aviso:
 *   usa `nombrarHijo={false}`.
 * - Si el hijo ya dice la cifra en su nombre, `etiqueta={() => ""}` deja el indicador solo visual.
 *
 * El contador y `punto` sobresalen de la caja del hijo y un contenedor con `overflow-hidden` los recorta; `punto="metido"` queda dentro.
 */
export function IndicadorBadge({
  children,
  cuenta,
  punto = false,
  max = MAXIMO,
  tono = "error",
  etiqueta = etiquetaPorDefecto,
  nombrarHijo,
  atributosMarca,
  className,
}: {
  children: ReactNode;
  cuenta?: number;
  punto?: boolean | "metido";
  max?: number;
  tono?: keyof typeof TONOS;
  etiqueta?: (cuenta?: number) => string;
  nombrarHijo?: boolean;
  atributosMarca?: React.HTMLAttributes<HTMLSpanElement> & { [dato: `data-${string}`]: string | undefined };
  className?: string;
}) {
  const idTexto = useId();
  const idPropio = useId();
  const n = cuenta !== undefined && Number.isFinite(cuenta) ? Math.trunc(cuenta) : 0;
  const tope = Number.isFinite(max) && max >= 1 ? Math.trunc(max) : MAXIMO;
  const visible = Boolean(punto) || n >= 1;
  const texto = visible ? etiqueta(punto ? undefined : n) : "";

  const hijo = isValidElement<PropsHijo>(children) ? children : null;
  const nombrar = texto !== "" && hijo !== null && (nombrarHijo ?? tieneNombre(hijo.type, hijo.props));
  const idHijo = hijo?.props.id ?? idPropio;

  return (
    <span data-slot="indicador-badge" className={cn("relative inline-flex w-fit shrink-0", className)}>
      {nombrar ? cloneElement(hijo, { id: idHijo, "aria-labelledby": `${hijo.props["aria-labelledby"] ?? idHijo} ${idTexto}` }) : children}
      {visible ? (
        <span
          {...atributosMarca}
          aria-hidden
          data-slot="indicador-badge-marca"
          className={cn(
            // El borde transparente no se ve, salvo con colores forzados (alto contraste), donde el relleno desaparece.
            "pointer-events-none absolute top-0 right-0 rounded-full border border-transparent ring-2 ring-card",
            punto === "metido"
              ? "top-1 right-1 size-2"
              : punto
                ? "size-2.5 translate-x-1/4 -translate-y-1/4"
                : "flex h-4 min-w-4 translate-x-1/2 -translate-y-1/2 items-center justify-center px-1 text-etiqueta leading-none font-semibold tabular-nums",
            TONOS[tono],
            atributosMarca?.className,
          )}
        >
          {punto ? null : n > tope ? `${tope}+` : n}
        </span>
      ) : null}
      {texto === "" ? null : (
        // Referido por `aria-labelledby` cuenta aunque esté oculto, y así no se lee dos veces.
        <span id={idTexto} hidden={nombrar} className={nombrar ? undefined : "sr-only"}>
          {texto}
        </span>
      )}
    </span>
  );
}
