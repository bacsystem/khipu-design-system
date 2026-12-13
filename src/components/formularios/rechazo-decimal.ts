"use client";

import { useState } from "react";
import { unirIds } from "@/components/formularios/campo-contexto";
import type { MotivoInvalidoDecimal } from "@/lib/decimal";

/** Avisos de los campos decimales (`EntradaMonto`, `EntradaDecimal`) cuando lo tecleado no se puede leer sin adivinar; cada uno se puede traducir. */
export type TextosAvisoDecimal = Record<MotivoInvalidoDecimal, string>;

export const TEXTOS_AVISO_ES: TextosAvisoDecimal = {
  ambiguo: "Ese número admite dos lecturas. Escríbelo sin separador de miles (1234) o con sus decimales completos (1.234,50).",
  decimales: "Tiene más decimales de los permitidos.",
  negativo: "No se admiten negativos.",
};

/** Lo que el campo recuerda de un texto que no pudo leer: el texto, por qué, y el `valor` que tenía el padre cuando se rechazó. */
export type Rechazo = { texto: string; motivo: MotivoInvalidoDecimal; valorAlRechazar: number | null };

/**
 * ¿Sigue en pie el rechazo cuando el padre entrega `valor`? Sí mientras sea `null`, el mismo `valor` que había al rechazar o `0`: son las respuestas de un padre que acepta el `null`,
 * que lo ignora (conserva el valor previo) o que guarda `v ?? 0`, y en ninguna de ellas el campo se corrigió. Solo otro número distinto (un reinicio o un recálculo desde fuera) lo borra.
 * Un reinicio a `null` cuando ya estaba en `null` no se distingue: remonta el campo con `key`.
 */
export function conservaRechazo(valor: number | null, valorAlRechazar: number | null): boolean {
  return valor === null || valor === 0 || valor === valorAlRechazar;
}

/**
 * Lo que el campo muestra y declara ante un rechazo. El aviso, el borde rojo y `aria-invalid` llegan **tras salir del campo** (`avisado`), no en cada pulsación: «1.234,56» pasa por «1.234»
 * al teclearse y no es un error. `onCambio(null)` sí es inmediato. `invalidoCampo` es el `invalido` del prop o del `Campo`; con `mostrarAviso` en `false` no hay mensaje propio ni id que describir.
 */
export function derivarRechazo({
  rechazo,
  avisado,
  invalidoCampo,
  mostrarAviso,
  textos,
  idAviso,
  describidoPor,
}: {
  rechazo: Pick<Rechazo, "motivo"> | null;
  avisado: boolean;
  invalidoCampo: boolean;
  mostrarAviso: boolean;
  textos: TextosAvisoDecimal;
  idAviso: string;
  describidoPor: string | undefined;
}): { marcado: boolean; aviso: string | null; ariaInvalid: true | undefined; ariaDescribedby: string | undefined } {
  const visible = rechazo !== null && avisado;
  const aviso = visible && mostrarAviso ? textos[rechazo.motivo] : null;
  const marcado = invalidoCampo || visible;
  return { marcado, aviso, ariaInvalid: marcado || undefined, ariaDescribedby: unirIds(describidoPor, aviso ? idAviso : undefined) };
}

/**
 * Estado del rechazo de un campo decimal. `registrar(texto, motivo)` va en el `onChange` (`motivo` undefined = texto legible), `alSalir()` en el `onBlur`.
 * `textoRechazado` es lo que hay que seguir mostrando mientras haya rechazo (también sin foco).
 */
export function useRechazoDecimal({
  id,
  valor,
  invalidoCampo,
  describidoPor,
  textos,
  mostrarAviso = true,
  onInvalido,
}: {
  id: string;
  valor: number | null;
  invalidoCampo: boolean;
  describidoPor: string | undefined;
  textos?: Partial<TextosAvisoDecimal>;
  mostrarAviso?: boolean;
  onInvalido?: (motivo: MotivoInvalidoDecimal | null) => void;
}) {
  const [rechazo, setRechazo] = useState<Rechazo | null>(null);
  const [avisado, setAvisado] = useState(false);
  if (rechazo && !conservaRechazo(valor, rechazo.valorAlRechazar)) {
    setRechazo(null);
    setAvisado(false);
  }
  const derivado = derivarRechazo({ rechazo, avisado, invalidoCampo, mostrarAviso, textos: { ...TEXTOS_AVISO_ES, ...textos }, idAviso: `${id}-aviso`, describidoPor });
  return {
    ...derivado,
    idAviso: `${id}-aviso`,
    textoRechazado: rechazo ? rechazo.texto : null,
    registrar(texto: string, motivo: MotivoInvalidoDecimal | undefined) {
      setRechazo(motivo ? { texto, motivo, valorAlRechazar: rechazo ? rechazo.valorAlRechazar : valor } : null);
      if (!motivo) setAvisado(false);
      if ((rechazo?.motivo ?? null) !== (motivo ?? null)) onInvalido?.(motivo ?? null);
    },
    alSalir() {
      if (rechazo) setAvisado(true);
    },
  };
}
