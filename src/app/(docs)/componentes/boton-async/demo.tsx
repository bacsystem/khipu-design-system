"use client";

import { FloppyDiskIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { BotonAsync } from "@/components/patrones/boton-async";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from "@/lib/estilos";

/** Una acción que tarda un momento, sin servidor. */
function useAccion(alTerminar?: () => void) {
  const [pendiente, setPendiente] = useState(false);
  // La función llega nueva en cada render: va en un ref para que no reinicie el reloj.
  const alFinal = useRef(alTerminar);
  useEffect(() => {
    alFinal.current = alTerminar;
  });
  useEffect(() => {
    if (!pendiente) return;
    const reloj = setTimeout(() => {
      setPendiente(false);
      alFinal.current?.();
    }, 1800);
    return () => clearTimeout(reloj);
  }, [pendiente]);
  return [pendiente, () => setPendiente(true)] as const;
}

export function Demo() {
  const [guardando, guardar] = useAccion();
  const [enviando, enviar] = useAccion();
  const [error, setError] = useState(false);
  const [intentando, intentar] = useAccion(() => setError(true));
  return (
    <>
      <Variante titulo="Pulsa para ver el estado pendiente">
        <BotonAsync pendiente={guardando} textoPendiente="Guardando…" icon={<FloppyDiskIcon className="size-4" />} className={BOTON_PRIMARIO} onClick={guardar}>
          Guardar
        </BotonAsync>
        <BotonAsync pendiente={enviando} textoPendiente="Enviando…" icon={<PaperPlaneTiltIcon className="size-4" />} className={BOTON_SECUNDARIO} onClick={enviar}>
          Enviar invitación
        </BotonAsync>
      </Variante>
      <Variante titulo="Pendiente y deshabilitado">
        <BotonAsync pendiente textoPendiente="Procesando…" className={BOTON_PRIMARIO}>
          Procesar
        </BotonAsync>
        <BotonAsync pendiente={false} disabled className={BOTON_SECUNDARIO}>
          Sin cambios
        </BotonAsync>
      </Variante>
      <Variante titulo="Cuando la acción falla">
        <BotonAsync
          pendiente={intentando}
          textoPendiente="Publicando…"
          className={BOTON_PRIMARIO}
          onClick={() => {
            setError(false);
            intentar();
          }}
        >
          Publicar
        </BotonAsync>
        <p role="alert" className="self-center text-control text-destructive-texto">
          {error ? "No se pudo publicar. Inténtalo en unos segundos." : null}
        </p>
      </Variante>
    </>
  );
}
