"use client";

import { useRef, useState } from "react";
import { CAMPO } from "@/lib/estilos";
import { LONGITUD_CODIGO, casillaAlcanzable, crearControlCodigo, soloDigitos } from "@/lib/codigo-verificacion";
import { cn } from "@/lib/utils";
import { useAtributosCampo, useCampo } from "@/components/formularios/campo-contexto";

/** Textos de `CampoCodigo`: pasa los que quieras traducir, el resto queda en castellano. */
export type TextosCampoCodigo = {
  /** Nombre accesible del grupo de casillas. Si lo pasas, manda también dentro de un `Campo` (que si no lo nombra con su etiqueta). */
  grupo: string;
  /** Nombre accesible de cada casilla (`posicion` empieza en 1). */
  digito: (posicion: number, total: number) => string;
};

export const TEXTOS_CAMPO_CODIGO_ES: TextosCampoCodigo = {
  grupo: "Código de verificación",
  digito: (posicion, total) => `Dígito ${posicion} de ${total}`,
};

/**
 * Código de un solo uso en casillas (por defecto 6): solo dígitos, teclado numérico y `autoComplete="one-time-code"` (el
 * móvil ofrece el código del SMS o del correo). Escribir pasa a la siguiente casilla; Retroceso en una vacía vuelve a la
 * anterior; ←/→, Inicio y Fin mueven el foco; pegar el código entero en cualquier casilla las rellena todas.
 * `onCompleto(codigo)` se llama al llenarse la última. Controlado (`valor` + `onCambio`) o no (`defaultValor`).
 * Dentro de un `Campo` con el mismo `id` la etiqueta nombra el grupo (salvo que se pase `textos.grupo`) y apunta a la primera casilla, y el
 * error marca todas (`aria-invalid`).
 */
export function CampoCodigo({
  id,
  longitud = LONGITUD_CODIGO,
  valor,
  defaultValor = "",
  onCambio,
  onCompleto,
  name,
  disabled,
  autoFocus,
  invalido,
  describidoPor,
  textos: textosParciales,
  className,
}: {
  /** `id` de la primera casilla (el `htmlFor` de la etiqueta); las demás son `<id>-2`, `<id>-3`… */
  id: string;
  longitud?: number;
  valor?: string;
  defaultValor?: string;
  onCambio?: (codigo: string) => void;
  onCompleto?: (codigo: string) => void;
  /** Con `name`, un `<input type="hidden">` lleva el código en el envío nativo del formulario. */
  name?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  invalido?: boolean;
  describidoPor?: string;
  textos?: Partial<TextosCampoCodigo>;
  className?: string;
}) {
  const textos = { ...TEXTOS_CAMPO_CODIGO_ES, ...textosParciales };
  const [interno, setInterno] = useState(() => soloDigitos(defaultValor, longitud));
  const codigo = valor === undefined ? interno : soloDigitos(valor, longitud);
  const casillas = useRef<(HTMLInputElement | null)[]>([]);
  const enfocandoDesdeElCampo = useRef(false);
  const a = useAtributosCampo({ id, invalido, describidoPor });
  // El nombre del grupo: `textos.grupo` si se pasa; si no, la etiqueta del `Campo` con el mismo `id`; suelto, el texto por defecto.
  const campo = useCampo();
  const idEtiqueta = !textosParciales?.grupo?.trim() && campo !== null && id === campo.id ? `${id}-etiqueta` : undefined;
  // Los manejadores viven en `lib/codigo-verificacion` (se prueban sin DOM); se crean en cada evento con el código de este render.
  const control = () =>
    crearControlCodigo({
      codigo,
      longitud,
      casilla: (indice) => casillas.current[indice],
      enfocandoDesdeElCampo,
      alCambiar: (siguiente) => {
        if (valor === undefined) setInterno(siguiente);
        onCambio?.(siguiente);
      },
      alCompletar: onCompleto,
    });

  return (
    <div
      role="group"
      aria-label={idEtiqueta ? undefined : textos.grupo?.trim() ? textos.grupo : TEXTOS_CAMPO_CODIGO_ES.grupo}
      aria-labelledby={idEtiqueta}
      aria-describedby={a["aria-describedby"]}
      className={cn("flex items-center gap-1.5 sm:gap-2", className)}
    >
      {Array.from({ length: longitud }, (_, indice) => (
        <input
          key={indice}
          ref={(elemento) => {
            casillas.current[indice] = elemento;
          }}
          id={indice === 0 ? id : `${id}-${indice + 1}`}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={indice === 0 ? "one-time-code" : "off"}
          aria-label={textos.digito(indice + 1, longitud)}
          aria-invalid={a["aria-invalid"]}
          // Fuera de la primera casilla vacía no se escribe: el foco salta a ella.
          tabIndex={indice === casillaAlcanzable(codigo, codigo.length, longitud) ? 0 : -1}
          autoFocus={autoFocus && indice === 0}
          disabled={disabled}
          value={codigo.charAt(indice)}
          onChange={(e) => control().cambio(indice, e.target.value, e.target.selectionStart)}
          onPaste={(e) => control().pegado(indice, e)}
          onKeyDown={(e) => control().tecla(indice, e)}
          onFocus={(e) => control().enfocada(indice, e.target)}
          className={cn(
            CAMPO,
            "w-10 min-w-0 px-0 text-center font-mono font-semibold tabular-nums sm:w-11",
          )}
        />
      ))}
      {name ? <input type="hidden" name={name} value={codigo} /> : null}
    </div>
  );
}
