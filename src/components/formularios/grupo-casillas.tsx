"use client";

import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { Fieldset } from "@base-ui/react/fieldset";
import { useId, useState, type ReactNode } from "react";
import { Casilla } from "@/components/formularios/casilla";
import { unirIds } from "@/components/formularios/campo-contexto";
import { AYUDA_CAMPO, ETIQUETA_CAMPO } from "@/lib/estilos";
import { alternarTodas, estadoPadre, ordenarSeleccion, type OpcionMarcable } from "@/lib/grupo-casillas";
import { cn } from "@/lib/utils";

export type OpcionCasilla<T extends string = string> = OpcionMarcable<T> & { etiqueta: ReactNode; descripcion?: ReactNode };

/**
 * Varias casillas bajo una leyenda (permisos, roles, columnas a exportar), con el valor como `string[]`.
 * `valor` + `onCambio` (controlado) o `defaultValor`. `onCambio` entrega la selección en el orden de `opciones`.
 * Con `seleccionarTodos` añade la casilla padre: indeterminada con una selección parcial; al pulsarla marca todas o, si ya lo están,
 * las desmarca (las deshabilitadas no cambian). Con `nombre`, un `<form>` nativo envía `nombre=valor` por cada marcada (la padre no se envía).
 */
export function GrupoCasillas<T extends string>({
  leyenda,
  opciones,
  valor,
  defaultValor,
  onCambio,
  seleccionarTodos = false,
  textoSeleccionarTodos = "Seleccionar todos",
  nombre,
  disabled,
  ayuda,
  error,
  className,
}: {
  leyenda: ReactNode;
  opciones: readonly OpcionCasilla<T>[];
  valor?: readonly T[];
  defaultValor?: readonly T[];
  onCambio?: (v: T[]) => void;
  seleccionarTodos?: boolean;
  textoSeleccionarTodos?: ReactNode;
  nombre?: string;
  disabled?: boolean;
  ayuda?: ReactNode;
  error?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [interno, setInterno] = useState<readonly T[]>(defaultValor ?? []);
  const actual = valor ?? interno;
  const cambiar = (siguiente: T[]) => {
    setInterno(siguiente);
    onCambio?.(siguiente);
  };
  const padre = estadoPadre(opciones, actual);
  const idLeyenda = `${id}-leyenda`;
  const idError = error ? `${id}-error` : undefined;
  const idAyuda = !error && ayuda ? `${id}-ayuda` : undefined;
  return (
    <Fieldset.Root id={id} aria-labelledby={idLeyenda} aria-describedby={unirIds(idError, idAyuda)} className={cn("grid min-w-0 content-start gap-2", className)}>
      <Fieldset.Legend id={idLeyenda} className={ETIQUETA_CAMPO}>
        {leyenda}
      </Fieldset.Legend>
      {seleccionarTodos ? (
        <Casilla
          id={`${id}-todos`}
          etiqueta={textoSeleccionarTodos}
          checked={padre.marcado}
          indeterminado={padre.indeterminado}
          onCheckedChange={() => cambiar(alternarTodas(opciones, actual))}
          disabled={disabled || opciones.every((o) => o.disabled)}
          invalido={!!error}
          describidoPor={idError}
        />
      ) : null}
      <CheckboxGroup value={[...actual]} onValueChange={(v) => cambiar(ordenarSeleccion(opciones, v as T[]))} disabled={disabled} className={cn("grid gap-2", seleccionarTodos && "pl-7")}>
        {opciones.map((o, i) => (
          <Casilla
            key={o.valor}
            id={`${id}-${i}`}
            etiqueta={o.etiqueta}
            descripcion={o.descripcion}
            name={nombre}
            value={o.valor}
            disabled={disabled || o.disabled}
            invalido={!!error}
            describidoPor={idError}
          />
        ))}
      </CheckboxGroup>
      {error ? (
        <p id={idError} role="alert" className="text-control text-destructive">
          {error}
        </p>
      ) : ayuda ? (
        <p id={idAyuda} className={AYUDA_CAMPO}>
          {ayuda}
        </p>
      ) : null}
    </Fieldset.Root>
  );
}
