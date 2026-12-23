"use client";

import { useAtributosCampo } from "@/components/formularios/campo-contexto";
import { useGrupoEntrada } from "@/components/formularios/grupo-entrada-contexto";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ReactElement, ReactNode } from "react";

export type OpcionSelect = {
  value: string;
  label: string;
  /** Opciones con el mismo `grupo` van juntas bajo ese rótulo (lo que un `<optgroup>` hacía), en el orden en que aparece cada grupo. */
  grupo?: string;
  disabled?: boolean;
};

type PropsComunes = {
  id: string;
  opciones: readonly OpcionSelect[];
  placeholder?: string;
  /** Marca el campo con error (`aria-invalid`, borde rojo) y lo une a su mensaje (`aria-describedby`). */
  invalido?: boolean;
  describidoPor?: string;
  disabled?: boolean;
  /** Nombre del input oculto que lleva el valor en un `<form>` nativo. */
  nombre?: string;
  required?: boolean;
  /** Valor en monoespaciada (series, códigos). */
  mono?: boolean;
  /** Nombre accesible cuando no hay un `<label htmlFor>` (una celda de tabla, una barra). */
  etiqueta?: string;
  className?: string;
};

type PropsSimple = PropsComunes & {
  multiple?: false;
  valor: string;
  onCambio?: (valor: string) => void;
};

type PropsMultiple = PropsComunes & {
  /** Permite elegir varias opciones. */
  multiple: true;
  valor: readonly string[];
  onCambio?: (valor: string[]) => void;
  /** Lo que muestra el campo con opciones elegidas, para traducirlo (por defecto «3 seleccionados»). */
  textoResumen?: (cantidad: number) => string;
};

const resumenPorDefecto = (cantidad: number) => `${cantidad} ${cantidad === 1 ? "seleccionado" : "seleccionados"}`;

/**
 * El combo de un formulario: el `Select` del design system (lista redondeada con check) con el aspecto de `CAMPO`, a lo ancho del campo.
 * Reemplaza al `<select>` nativo, que el sistema operativo dibuja a su manera (lista gris en Windows, rueda en iOS).
 *
 * - `valor` y `onCambio` hablan en texto, como un `<select>`: `""` es «nada elegido» y muestra `placeholder`, salvo que una opción tenga `value: ""`
 *   (p. ej. «Sin incoterm»), que entonces se muestra como cualquier otra.
 * - Con `multiple`, `valor` y `onCambio` hablan en `string[]`, la lista no se cierra al elegir y el campo resume cuántas van («3 seleccionados», `textoResumen`).
 * - `id` va en el disparador: un `<label htmlFor>` (el de `Campo`) lo nombra y lo enfoca.
 * - `nombre` y `required`: el input oculto de base-ui, para un `<form>` nativo (con `multiple`, uno por valor elegido).
 * - En `accionInicio`/`accionFin` de un `GrupoEntrada` se compacta; ahí necesita su propio `id` y `etiqueta`.
 * - Para catálogos largos donde conviene escribir para buscar (países, clientes), usa `Combobox`.
 */
export function SelectCampo(props: PropsMultiple): ReactElement;
export function SelectCampo(props: PropsSimple): ReactElement;
export function SelectCampo(props: PropsSimple | PropsMultiple) {
  const { id, opciones, placeholder, invalido, describidoPor, disabled, nombre, required, mono, etiqueta, className } = props;
  const a = useAtributosCampo({ id, invalido, describidoPor });
  const enAccion = useGrupoEntrada()?.parte === "accion";
  const conVacio = opciones.some((o) => o.value === "");
  const grupos: { grupo: string | undefined; opciones: OpcionSelect[] }[] = [];
  for (const o of opciones) {
    const g = grupos.find((x) => x.grupo === o.grupo);
    if (g) g.opciones.push(o);
    else grupos.push({ grupo: o.grupo, opciones: [o] });
  }
  const item = (o: OpcionSelect) => (
    <SelectItem key={o.value} value={o.value} disabled={o.disabled} className={cn(mono && "font-mono")}>
      {o.label}
    </SelectItem>
  );

  const comunes = { items: opciones.map((o) => ({ value: o.value, label: o.label })), disabled, name: nombre, required };
  const control = (valorVisible: ReactNode) => (
    <>
      <SelectTrigger
        id={id}
        size={enAccion ? "grupo" : "campo"}
        aria-label={etiqueta}
        aria-invalid={a["aria-invalid"]}
        aria-describedby={a["aria-describedby"]}
        className={cn(enAccion ? "w-auto min-w-0" : "w-full min-w-0", mono && "font-mono", className)}
      >
        {valorVisible}
      </SelectTrigger>
      {/* Con varias no hay «la opción elegida» que alinear sobre el campo: la lista abre debajo. */}
      <SelectContent alignItemWithTrigger={props.multiple ? false : undefined}>
        {grupos.map((g, i) =>
          g.grupo === undefined ? (
            g.opciones.map(item)
          ) : (
            <SelectGroup key={`${g.grupo}-${i}`}>
              <SelectLabel>{g.grupo}</SelectLabel>
              {g.opciones.map(item)}
            </SelectGroup>
          ),
        )}
      </SelectContent>
    </>
  );

  if (props.multiple) {
    const { valor, onCambio, textoResumen = resumenPorDefecto } = props;
    return (
      <Select {...comunes} multiple value={[...new Set(valor)]} onValueChange={(v) => onCambio?.(v as string[])}>
        {control(<SelectValue className="min-w-0 truncate">{(v: string[]) => (v.length ? textoResumen(v.length) : placeholder)}</SelectValue>)}
      </Select>
    );
  }
  const { valor, onCambio } = props;
  return (
    <Select {...comunes} value={valor === "" && !conVacio ? null : valor} onValueChange={(v) => onCambio?.((v as string | null) ?? "")}>
      {control(<SelectValue placeholder={placeholder} className="min-w-0 truncate" />)}
    </Select>
  );
}
