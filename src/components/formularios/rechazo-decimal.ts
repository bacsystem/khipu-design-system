"use client";

import { useEffect, useRef, useState } from "react";
import { unirIds } from "@/components/formularios/campo-contexto";
import type { MotivoInvalidoDecimal } from "@/lib/decimal";

/** Avisos de los campos decimales (`EntradaMonto`, `EntradaDecimal`) cuando lo tecleado no se puede leer sin adivinar; cada uno se puede traducir. */
export type TextosAvisoDecimal = Record<MotivoInvalidoDecimal, string>;

/** @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`. */
export const TEXTOS_AVISO_ES: TextosAvisoDecimal = {
  ambiguo: "Ese número admite dos lecturas. Escríbelo sin separador de miles (1234) o con sus decimales completos (1.234,50).",
  decimales: "Tiene más decimales de los permitidos.",
  negativo: "No se admiten negativos.",
};

/**
 * Lo que el campo recuerda de un texto que no pudo leer: el texto, por qué, y el `valor` que tenía el padre cuando se rechazó.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export type Rechazo = { texto: string; motivo: MotivoInvalidoDecimal; valorAlRechazar: number | null };

/**
 * ¿Sigue en pie el rechazo cuando el padre entrega `valor`? Sí mientras sea `null`, el mismo `valor` que había al rechazar o `0`: son las respuestas de un padre que acepta el `null`,
 * que lo ignora (conserva el valor previo) o que guarda `v ?? 0`, y en ninguna de ellas el campo se corrigió. Solo otro número distinto (un reinicio o un recálculo desde fuera) lo borra.
 * Consecuencia aceptada: con un rechazo a la vista, el padre no puede poner `null`, `0` ni el valor previo desde fuera (un «limpiar a 0» o «restaurar» no se nota); para eso remonta el campo con `key`.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function conservaRechazo(valor: number | null, valorAlRechazar: number | null): boolean {
  return valor === null || valor === 0 || valor === valorAlRechazar;
}

/**
 * Lo que el campo muestra y declara ante un rechazo. El aviso, el borde rojo y `aria-invalid` llegan **tras salir del campo** (`avisado`), no en cada pulsación: «1.234,56» pasa por «1.234»
 * al teclearse y no es un error. `onCambio(null)` sí es inmediato. `invalidoCampo` es el `invalido` del prop o del `Campo`; con `mostrarAviso` en `false` no hay mensaje propio ni id que describir.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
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
 * Estado del rechazo de un campo decimal: lo que no se pudo leer y si el aviso ya se debe ver (tras salir del campo o pulsar Enter).
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export type EstadoRechazo = { rechazo: Rechazo | null; avisado: boolean };

/** @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`. */
export const ESTADO_RECHAZO_INICIAL: EstadoRechazo = { rechazo: null, avisado: false };

/** @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`. */
export type EventoRechazo =
  | { tipo: "teclear"; texto: string; motivo: MotivoInvalidoDecimal | undefined; valor: number | null }
  | { tipo: "salir" }
  | { tipo: "valor"; valor: number | null };

/**
 * Transiciones del rechazo, puras:
 * - `teclear`: con motivo recuerda el texto y el `valor` que tenía el padre la primera vez, y conserva si ya se había avisado; sin motivo (texto legible) lo borra y deja de avisar.
 * - `salir` (blur o Enter): si hay rechazo, ya se avisa.
 * - `valor` (el padre cambió `valor`): si ya no `conservaRechazo`, se borra todo. Devuelve el mismo objeto si nada cambia.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function transicionRechazo(estado: EstadoRechazo, evento: EventoRechazo): EstadoRechazo {
  switch (evento.tipo) {
    case "teclear":
      return evento.motivo
        ? { rechazo: { texto: evento.texto, motivo: evento.motivo, valorAlRechazar: estado.rechazo ? estado.rechazo.valorAlRechazar : evento.valor }, avisado: estado.avisado }
        : { rechazo: null, avisado: false };
    case "salir":
      return estado.rechazo && !estado.avisado ? { ...estado, avisado: true } : estado;
    case "valor":
      return estado.rechazo && !conservaRechazo(evento.valor, estado.rechazo.valorAlRechazar) ? ESTADO_RECHAZO_INICIAL : estado;
  }
}

/**
 * El motivo que se ve ahora (el aviso ya llegó), o `null`. Es lo que entrega `onInvalido`.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function motivoVisible(estado: EstadoRechazo): MotivoInvalidoDecimal | null {
  return estado.rechazo && estado.avisado ? estado.rechazo.motivo : null;
}

/**
 * El texto del `setCustomValidity` del `<input>`: el aviso mientras haya rechazo (aunque aún no se vea) y `""` sin él, que es lo que libera la validación nativa.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function mensajeValidez(estado: EstadoRechazo, textos: TextosAvisoDecimal): string {
  return estado.rechazo ? textos[estado.rechazo.motivo] : "";
}

/**
 * Lo que `onInvalido` debe emitir: `{ motivo }` (puede ser `null`) si el motivo visible cambió respecto del último emitido, o `undefined` si no hay nada que decir.
 * Con `siguiente = null` es también el desmontaje: si lo último emitido no era `null`, la app recibe un `null` y no se queda con un motivo de un campo que ya no existe.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function emisionInvalido(previo: MotivoInvalidoDecimal | null, siguiente: MotivoInvalidoDecimal | null): { motivo: MotivoInvalidoDecimal | null } | undefined {
  return previo === siguiente ? undefined : { motivo: siguiente };
}

/**
 * Un paso del seguimiento de lo emitido a `onInvalido`: `{ tipo: "visible", motivo }` cuando el efecto ve el motivo visible, `{ tipo: "limpiar" }` cuando se ejecuta la limpieza de los efectos.
 * La limpieza ocurre al desmontar y también al ocultarse el campo con `<Activity>` (que luego vuelve a ejecutar los efectos): por eso deja `previo` en `null`, coherente con el `null` que emite, y al mostrarse
 * otra vez el motivo visible se vuelve a emitir (`["ambiguo", null, "ambiguo"]`, no `["ambiguo", null, null]`). Devuelve el nuevo `previo` y lo que hay que emitir (o `undefined`).
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function pasoInvalido(
  previo: MotivoInvalidoDecimal | null,
  evento: { tipo: "visible"; motivo: MotivoInvalidoDecimal | null } | { tipo: "limpiar" },
): { previo: MotivoInvalidoDecimal | null; emitir: { motivo: MotivoInvalidoDecimal | null } | undefined } {
  const siguiente = evento.tipo === "visible" ? evento.motivo : null;
  return { previo: siguiente, emitir: emisionInvalido(previo, siguiente) };
}

/**
 * Aplica `pasoInvalido` a las refs del hook: guarda el nuevo `previo` y llama a la versión más reciente de `onInvalido` si hay algo que emitir.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function emitirInvalido(previo: { current: MotivoInvalidoDecimal | null }, alInvalido: { current: ((motivo: MotivoInvalidoDecimal | null) => void) | undefined }, evento: Parameters<typeof pasoInvalido>[1]) {
  const paso = pasoInvalido(previo.current, evento);
  previo.current = paso.previo;
  if (paso.emitir) alInvalido.current?.(paso.emitir.motivo);
}

/**
 * Todo lo que el campo deduce del estado guardado y del `valor` actual del padre: el estado vigente (el valor de fuera ya aplicado), el motivo visible y el mensaje de validez nativa.
 *
 * @internal Lo usa `useRechazoDecimal`, el estado de `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
 */
export function vistaRechazo(estado: EstadoRechazo, valor: number | null, textos: TextosAvisoDecimal): { estado: EstadoRechazo; visible: MotivoInvalidoDecimal | null; mensajeValidez: string } {
  const vigente = transicionRechazo(estado, { tipo: "valor", valor });
  return { estado: vigente, visible: motivoVisible(vigente), mensajeValidez: mensajeValidez(vigente, textos) };
}

/**
 * Estado del rechazo de un campo decimal. `registrar(texto, motivo)` va en el `onChange` (`motivo` undefined = texto legible); `alSalir()` en el `onBlur` y en Enter; devuelve `[estado, conectarInput]`: `conectarInput` va en el `ref` del `<input>`.
 * `textoRechazado` es lo que hay que seguir mostrando mientras haya rechazo (también sin foco).
 * `onInvalido` se llama solo cuando cambia lo que se muestra: al hacerse visible el aviso (al salir o con Enter), al cambiar su motivo mientras es visible y con `null` cuando desaparece
 * (texto corregido o un valor puesto desde fuera), nunca por tecla. Mientras haya rechazo, el `<input>` lleva `setCustomValidity` con el aviso: la validación nativa de un `<form>` bloquea el envío,
 * salvo con `<form noValidate>`: ahí usa `onInvalido` para no enviar. Al desmontarse con un motivo visible emite `null`.
 *
 * @internal Lo usan `EntradaMonto` y `EntradaDecimal`. No es API pública: puede cambiar o desaparecer en cualquier versión, sin deprecación previa (ADR 0001); usa `EntradaMonto` o `EntradaDecimal`.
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
  const [estado, setEstado] = useState(ESTADO_RECHAZO_INICIAL);
  const textosFinales = { ...TEXTOS_AVISO_ES, ...textos };
  const vista = vistaRechazo(estado, valor, textosFinales);
  if (vista.estado !== estado) setEstado(vista.estado);
  const actual = vista.estado;
  const derivado = derivarRechazo({ rechazo: actual.rechazo, avisado: actual.avisado, invalidoCampo, mostrarAviso, textos: textosFinales, idAviso: `${id}-aviso`, describidoPor });
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const previo = useRef<MotivoInvalidoDecimal | null>(null);
  const alInvalido = useRef(onInvalido);
  useEffect(() => {
    alInvalido.current = onInvalido;
  }, [onInvalido]);
  useEffect(() => {
    input?.setCustomValidity(vista.mensajeValidez);
  }, [input, vista.mensajeValidez]);
  useEffect(() => {
    emitirInvalido(previo, alInvalido, { tipo: "visible", motivo: vista.visible });
  }, [vista.visible]);
  useEffect(() => () => emitirInvalido(previo, alInvalido, { tipo: "limpiar" }), []);
  const estadoRechazo = {
    ...derivado,
    idAviso: `${id}-aviso`,
    textoRechazado: actual.rechazo ? actual.rechazo.texto : null,
    registrar(texto: string, motivo: MotivoInvalidoDecimal | undefined) {
      setEstado((e) => transicionRechazo(e, { tipo: "teclear", texto, motivo, valor }));
    },
    alSalir() {
      setEstado((e) => transicionRechazo(e, { tipo: "salir" }));
    },
  };
  return [estadoRechazo, setInput] as const;
}
