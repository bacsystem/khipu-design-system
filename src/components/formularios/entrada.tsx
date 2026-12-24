"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ajustarAltura } from "@/lib/ajustar-altura";
import { avisoRestantes, TEXTOS_CONTADOR, type TextosContador } from "@/lib/contador-texto";
import { CAMPO, CAMPO_EN_GRUPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { unirIds, useAtributosCampo } from "@/components/formularios/campo-contexto";
import { useGrupoEntrada } from "@/components/formularios/grupo-entrada-contexto";

type AriaInvalid = React.AriaAttributes["aria-invalid"];

/** `true`/`"true"` y `false`/`"false"` se leen como el booleano de `invalido`; `"grammar"` y `"spelling"` no son un sí o un no. */
function invalidoNativo(v: AriaInvalid): boolean | undefined {
  return v === undefined || v === "grammar" || v === "spelling" ? undefined : v === true || v === "true";
}

/** Los valores nativos que no son booleanos se pasan tal cual al DOM, con o sin `Campo`. */
function ariaInvalidNativo(v: AriaInvalid): "grammar" | "spelling" | undefined {
  return v === "grammar" || v === "spelling" ? v : undefined;
}

/**
 * Input con la receta `CAMPO`; `invalido` pinta el borde rojo. `mono` para códigos, series, RUC.
 * Dentro de un `Campo` con el mismo `id` se marca solo (`aria-invalid`, `aria-describedby`); lo que se pase por props manda
 * (`invalido`, `describidoPor` o `aria-describedby`, que se suman a los del campo).
 * Dentro de un `GrupoEntrada` deja el borde y el anillo al grupo y suma a `aria-describedby` los adornos de texto.
 */
export function Entrada({
  className,
  invalido,
  describidoPor,
  mono,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
  ...props
}: React.ComponentProps<"input"> & { invalido?: boolean; describidoPor?: string; mono?: boolean }) {
  const a = useAtributosCampo({ id: props.id, invalido: invalido ?? invalidoNativo(ariaInvalid), describidoPor: unirIds(describidoPor, ariaDescribedby) });
  const grupo = useGrupoEntrada();
  const enGrupo = grupo?.parte === "control";
  return (
    <input
      aria-invalid={ariaInvalidNativo(ariaInvalid) ?? a["aria-invalid"]}
      aria-describedby={enGrupo ? unirIds(a["aria-describedby"], grupo.describidoPor) : a["aria-describedby"]}
      data-grupo-control={enGrupo ? "" : undefined}
      className={cn(enGrupo ? CAMPO_EN_GRUPO : CAMPO, mono && "font-mono", !enGrupo && a.invalido && "border-destructive focus:border-destructive focus:ring-destructive/20", className)}
      {...props}
    />
  );
}

/** Alto de `filas` líneas más el `py-2` y el borde de 1 px. */
const altoDeFilas = (filas: number) => `calc(${filas}lh + 1rem + 2px)`;

/**
 * Textarea con la misma receta (altura mínima de 3 líneas, redimensionable en vertical) y el mismo enlace con `Campo` que `Entrada`.
 * `autoAjuste` la hace crecer con el texto, entre `minFilas` (3) y `maxFilas` (sin tope); a partir de ahí se desplaza.
 * `contador`, junto con `maxLength`, pinta «120/250» debajo y avisa al lector de pantalla cerca del límite (último 10 %).
 * Cuenta como `maxLength`: en unidades UTF-16 (un emoji suele valer 2).
 * Un valor puesto por código sin evento `input` (`ref.current.value = …`, el `setValue` de react-hook-form) se ve en el contador
 * y en la altura medida por JS al siguiente render del componente; para que sea inmediato, contrólalo con `value` o dispara `input`.
 */
export function AreaTexto({
  className,
  invalido,
  describidoPor,
  autoAjuste,
  minFilas = 3,
  maxFilas,
  contador,
  textosContador,
  ref,
  style,
  onInput,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedby,
  ...props
}: React.ComponentProps<"textarea"> & {
  invalido?: boolean;
  describidoPor?: string;
  autoAjuste?: boolean;
  minFilas?: number;
  maxFilas?: number;
  contador?: boolean;
  textosContador?: Partial<TextosContador>;
}) {
  const a = useAtributosCampo({ id: props.id, invalido: invalido ?? invalidoNativo(ariaInvalid), describidoPor: unirIds(describidoPor, ariaDescribedby) });
  const textos = { ...TEXTOS_CONTADOR, ...textosContador };
  const maximo = contador ? props.maxLength : undefined;
  const idContador = `${useId()}-contador`;

  const area = useRef<HTMLTextAreaElement | null>(null);
  // La ref propia no puede quitarle la suya a quien usa el componente (react-hook-form, un `focus()`).
  const unirRef = useCallback(
    (el: HTMLTextAreaElement | null) => {
      area.current = el;
      if (typeof ref === "function") {
        const limpiar = ref(el);
        return () => {
          area.current = null;
          if (typeof limpiar === "function") limpiar();
          else ref(null);
        };
      }
      if (ref) ref.current = el;
      return () => {
        area.current = null;
        if (ref) ref.current = null;
      };
    },
    [ref],
  );

  // Sin `value`, el largo vive en el DOM.
  const [largoDom, setLargoDom] = useState(() => String(props.defaultValue ?? "").length);
  const largo = props.value !== undefined ? String(props.value).length : largoDom;
  // Último valor medido: medir fuerza un layout, así que solo se hace cuando el texto cambia (o el ancho).
  const medido = useRef<string | null>(null);
  const sincronizar = useCallback(() => {
    const el = area.current;
    if (!el) return;
    medido.current = el.value;
    if (autoAjuste) ajustarAltura(el);
    if (maximo !== undefined) setLargoDom(el.value.length);
  }, [autoAjuste, maximo]);

  // Al montar y si cambian los topes; después, en cada render, solo si el texto es otro (`value` nuevo o puesto por ref).
  useLayoutEffect(sincronizar, [sincronizar, minFilas]);
  useLayoutEffect(() => {
    if (area.current && area.current.value !== medido.current) sincronizar();
  });

  useEffect(() => {
    const el = area.current;
    if (!el || (!autoAjuste && maximo === undefined)) return;
    // `form.reset()` cambia el valor sin evento `input`, y después de avisar.
    let espera: ReturnType<typeof setTimeout> | undefined;
    const alReiniciar = () => {
      espera = setTimeout(sincronizar);
    };
    const formulario = el.form;
    formulario?.addEventListener("reset", alReiniciar);
    // Al cambiar el ancho cambian los saltos de línea (y un área oculta al montar mide 0). El alto no se mira: lo cambia el ajuste.
    // Con `field-sizing` no hay nada que observar.
    const porJs = autoAjuste && !CSS.supports("field-sizing", "content");
    let ancho = porJs ? el.offsetWidth : 0;
    const observador = porJs
      ? new ResizeObserver(() => {
          if (el.offsetWidth === ancho) return;
          ancho = el.offsetWidth;
          ajustarAltura(el);
        })
      : undefined;
    observador?.observe(el);
    return () => {
      clearTimeout(espera);
      formulario?.removeEventListener("reset", alReiniciar);
      observador?.disconnect();
    };
  }, [autoAjuste, maximo, sincronizar]);

  // Se anuncia al dejar de escribir, no en cada tecla; y solo a quien está escribiendo.
  const [aviso, setAviso] = useState("");
  const restantes = textos.restantes;
  useEffect(() => {
    if (maximo === undefined) return;
    const espera = setTimeout(() => {
      if (document.activeElement === area.current) setAviso(avisoRestantes(largo, maximo, restantes));
    }, 1000);
    return () => clearTimeout(espera);
  }, [largo, maximo, restantes]);

  const control = (
    <textarea
      ref={unirRef}
      aria-invalid={ariaInvalidNativo(ariaInvalid) ?? a["aria-invalid"]}
      aria-describedby={maximo === undefined ? a["aria-describedby"] : unirIds(a["aria-describedby"], idContador)}
      className={cn(
        CAMPO,
        "h-auto min-h-20 py-2 leading-relaxed",
        // `[&]:` porque `cn` no quita el `h-control` de `CAMPO` y con él no crecería; `h-auto!` pisaría la altura que mide el JS.
        autoAjuste ? "field-sizing-content resize-none [&]:h-auto" : "resize-y",
        a.invalido && "border-destructive focus:border-destructive focus:ring-destructive/20",
        className,
      )}
      style={autoAjuste ? { minHeight: altoDeFilas(minFilas), maxHeight: maxFilas === undefined ? undefined : altoDeFilas(maxFilas), ...style } : style}
      onInput={(e) => {
        onInput?.(e);
        sincronizar();
      }}
      {...props}
    />
  );
  if (maximo === undefined) return control;
  return (
    <div className="grid gap-1">
      {control}
      <span aria-hidden="true" className={cn("justify-self-end text-etiqueta tabular-nums", largo > maximo ? "text-destructive" : "text-muted-foreground")}>
        {textos.contador(largo, maximo)}
      </span>
      <span id={idContador} hidden>
        {textos.descripcion(largo, maximo)}
      </span>
      <span aria-live="polite" className="sr-only">
        {aviso}
      </span>
    </div>
  );
}
