"use client";

import { Field } from "@base-ui/react/field";
import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { useAtributosCampo, useCampo } from "@/components/formularios/campo-contexto";
import { cn } from "@/lib/utils";

// El foco lo recibe el `<input>` oculto de dentro de la manija: el contorno va con `has-`, en `--ring` opaco (3:1).
const PULGAR = "block size-[18px] rounded-full bg-white shadow-[0_0_0_1.5px_var(--primary),0_2px_6px_rgba(0,0,0,0.15)] outline-none transition-transform duration-(--duracion-rapida) ease-salida has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring data-dragging:scale-110";

/** Sin `Campo` que lo nombre, la `etiqueta` es obligatoria: el tipo pide una de las dos vías (`etiqueta`, o el `id` del `Campo`). */
type NombreDeslizador =
  | {
      /** El mismo `id` del `Campo` que lo envuelve: recibe su error o su ayuda. */
      id?: string;
      /** Nombre accesible del control (o de cada manija, como "Monto" → "Monto mínimo"/"Monto máximo" en un rango). */
      etiqueta: string;
    }
  | {
      /** El mismo `id` del `Campo` que lo envuelve: su etiqueta nombra el control. */
      id: string;
      etiqueta?: undefined;
    };

let avisado = false;
/** Una vez, no en cada arrastre. */
function avisarSinNombre() {
  if (avisado) return;
  avisado = true;
  console.warn("khipu: un Deslizador sin `etiqueta` necesita un `Campo` con su mismo `id` para tener nombre accesible.");
}

/**
 * Control deslizante para una magnitud continua (monto, cantidad, porcentaje) o un rango de dos manijas
 * (`valor` como tupla). Para un rango de fechas usa `EntradaRangoFechas`, no esto.
 */
export function Deslizador({
  id,
  etiqueta,
  valor,
  onCambio,
  min = 0,
  max = 100,
  paso = 1,
  formato,
  disabled,
  invalido,
  describidoPor,
  className,
}: NombreDeslizador & {
  valor: number | readonly [number, number];
  onCambio: (v: number | [number, number]) => void;
  min?: number;
  max?: number;
  paso?: number;
  /** Formatea el valor mostrado a la derecha; por defecto el número tal cual. */
  formato?: (v: number) => string;
  disabled?: boolean;
  /** Marca el campo con error y lo une a su mensaje; dentro de un `Campo` con el mismo `id` se enlazan solos. */
  invalido?: boolean;
  describidoPor?: string;
  className?: string;
}) {
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const campo = useCampo();
  // La etiqueta de `Campo` no puede apuntar a este control: lo nombra por `aria-labelledby`.
  const idEtiqueta = campo !== null && id === campo.id ? `${id}-etiqueta` : undefined;
  const rango = Array.isArray(valor);
  // Un `id` sin `Campo` pasa el tipo pero deja las manijas sin nombre (WCAG 4.1.2).
  if (process.env.NODE_ENV !== "production" && !etiqueta && !idEtiqueta) avisarSinNombre();
  const f = formato ?? ((v: number) => String(v));
  const extremo = (i: number) => (i === 0 ? "mínimo" : "máximo");
  // Con `etiqueta` propia cada manija se llama por ella; sin ella, por la de `Campo` (y en un rango, más su extremo).
  const nombreManija = (i: number) =>
    etiqueta ? { "aria-label": rango ? `${etiqueta} ${extremo(i)}` : etiqueta } : { "aria-labelledby": idEtiqueta && (rango ? `${idEtiqueta} ${id}-extremo-${i}` : idEtiqueta) };

  return (
    // `Field` de base-ui es quien pone `aria-invalid` en el `<input type="range">` de cada manija; `contents` no añade caja.
    <Field.Root invalid={a.invalido} className="contents">
      <SliderPrimitive.Root
        id={id}
        // Con un solo valor la manija ya lleva ese nombre; repetirlo en el grupo se oiría dos veces.
        aria-labelledby={rango ? idEtiqueta : undefined}
        value={valor}
        onValueChange={(v) => onCambio(v as number | [number, number])}
        min={min}
        max={max}
        step={paso}
        disabled={disabled}
        className={cn("grid gap-1.5", className)}
      >
        <span className="text-control font-semibold text-foreground tabular-nums">
          {rango ? `${f(valor[0])} – ${f(valor[1])}` : f(valor as number)}
        </span>
        {rango && !etiqueta && idEtiqueta
          ? [0, 1].map((i) => (
              <span key={i} id={`${id}-extremo-${i}`} hidden>
                {extremo(i)}
              </span>
            ))
          : null}
        <SliderPrimitive.Control className="flex w-full items-center py-2">
          <SliderPrimitive.Track className={cn("relative h-1 w-full rounded-full bg-secondary", a.invalido && "bg-destructive/25 ring-1 ring-destructive")}>
            <SliderPrimitive.Indicator className="absolute h-full rounded-full bg-primary" />
            <SliderPrimitive.Thumb className={PULGAR} {...nombreManija(0)} aria-describedby={a["aria-describedby"]} />
            {rango ? <SliderPrimitive.Thumb className={PULGAR} {...nombreManija(1)} aria-describedby={a["aria-describedby"]} /> : null}
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
    </Field.Root>
  );
}
