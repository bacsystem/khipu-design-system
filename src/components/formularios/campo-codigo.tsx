"use client";

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { CAMPO } from "@/lib/estilos";
import {
  LONGITUD_CODIGO,
  borrarDigito,
  casillaAlcanzable,
  escribirDigitos,
  soloDigitos,
  textoEscrito,
  type EstadoCodigo,
} from "@/lib/codigo-verificacion";
import { cn } from "@/lib/utils";
import { useAtributosCampo } from "@/components/formularios/campo-contexto";

/** Textos de `CampoCodigo`: pasa los que quieras traducir, el resto queda en castellano. */
export type TextosCampoCodigo = {
  /** Nombre accesible del grupo de casillas. */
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
 * Dentro de un `Campo` con el mismo `id` la etiqueta apunta a la primera casilla y el error marca todas (`aria-invalid`).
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
  // El foco que mueve el propio campo llega antes de que React pinte el código nuevo: `onFocus` vería el código viejo y
  // devolvería el foco a la casilla anterior. Solo el foco del usuario (clic, Tab) se corrige a la primera vacía.
  const enfocandoDesdeElCampo = useRef(false);
  const a = useAtributosCampo({ id, invalido, describidoPor });

  function enfocar(indice: number) {
    const casilla = casillas.current[indice];
    enfocandoDesdeElCampo.current = true;
    try {
      casilla?.focus();
      casilla?.select();
    } finally {
      enfocandoDesdeElCampo.current = false;
    }
  }

  function aplicar(siguiente: EstadoCodigo) {
    if (siguiente.codigo !== codigo) {
      if (valor === undefined) setInterno(siguiente.codigo);
      onCambio?.(siguiente.codigo);
      if (siguiente.codigo.length === longitud) onCompleto?.(siguiente.codigo);
    }
    enfocar(siguiente.foco);
  }

  function alCambiar(indice: number, nuevo: string, cursor: number | null) {
    const anterior = codigo.charAt(indice);
    // Un teclado de Android puede borrar sin mandar una tecla útil: el campo vacío es un retroceso.
    if (nuevo === "") return aplicar(borrarDigito(codigo, indice, longitud));
    aplicar(escribirDigitos(codigo, indice, textoEscrito(nuevo, anterior, cursor), longitud));
  }

  function alPegar(indice: number, evento: ClipboardEvent<HTMLInputElement>) {
    evento.preventDefault();
    aplicar(escribirDigitos(codigo, indice, evento.clipboardData.getData("text"), longitud));
  }

  function alTeclear(indice: number, evento: KeyboardEvent<HTMLInputElement>) {
    const ultima = casillaAlcanzable(codigo, longitud - 1, longitud);
    const destinos: Record<string, number> = { ArrowLeft: indice - 1, ArrowRight: indice + 1, Home: 0, End: ultima };
    if (evento.key === "Backspace") {
      evento.preventDefault();
      aplicar(borrarDigito(codigo, indice, longitud));
    } else if (evento.key === "Delete") {
      evento.preventDefault();
      if (indice < codigo.length) aplicar(borrarDigito(codigo, indice, longitud));
    } else if (evento.key in destinos) {
      evento.preventDefault();
      enfocar(casillaAlcanzable(codigo, destinos[evento.key]!, longitud));
    } else if (/^[0-9]$/.test(evento.key) && !evento.ctrlKey && !evento.metaKey && !evento.altKey) {
      // Se escribe aquí y no en `onChange`: teclear el mismo dígito que ya tiene la casilla no cambia su valor y React no
      // avisaría, así que el foco no avanzaría. `onChange` queda para el autocompletado y los teclados que no mandan tecla.
      evento.preventDefault();
      aplicar(escribirDigitos(codigo, indice, evento.key, longitud));
    }
  }

  return (
    <div
      role="group"
      aria-label={textos.grupo}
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
          onChange={(e) => alCambiar(indice, e.target.value, e.target.selectionStart)}
          onPaste={(e) => alPegar(indice, e)}
          onKeyDown={(e) => alTeclear(indice, e)}
          onFocus={(e) => {
            if (enfocandoDesdeElCampo.current) return;
            const alcanzable = casillaAlcanzable(codigo, indice, longitud);
            if (alcanzable !== indice) enfocar(alcanzable);
            else e.target.select();
          }}
          className={cn(
            CAMPO,
            "w-10 min-w-0 px-0 text-center font-mono font-semibold tabular-nums sm:w-11",
            a.invalido && "border-destructive focus:border-destructive focus:ring-destructive/20",
          )}
        />
      ))}
      {name ? <input type="hidden" name={name} value={codigo} /> : null}
    </div>
  );
}
