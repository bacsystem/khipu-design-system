"use client";

import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { Alerta } from "@/components/feedback/alerta";
import { BotonCerrar } from "@/components/ui/boton-cerrar";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

const AVISOS = [
  { tono: "info", texto: "Hay una versión nueva del proyecto." },
  { tono: "ok", texto: "Los cambios se guardaron." },
  { tono: "aviso", texto: "Tu prueba termina en 21 días." },
  { tono: "error", texto: "No se pudo sincronizar." },
] as const;

export function Demo() {
  const [cerrados, setCerrados] = useState<string[]>([]);
  return (
    <>
      <Variante titulo="Tamaños">
        <BotonCerrar etiqueta="Cerrar (32 px)" />
        <BotonCerrar etiqueta="Cerrar (compacto)" tamano="sm" />
      </Variante>
      <Variante titulo="Deshabilitado">
        <BotonCerrar etiqueta="Cerrar (deshabilitado)" disabled className="disabled:opacity-50" />
      </Variante>
      <Variante titulo="En una alerta descartable, con el color del tono">
        <div className="grid w-full gap-2">
          {AVISOS.filter((aviso) => !cerrados.includes(aviso.tono)).map((aviso) => (
            <Alerta key={aviso.tono} tono={aviso.tono} onCerrar={() => setCerrados((c) => [...c, aviso.tono])}>
              {aviso.texto}
            </Alerta>
          ))}
        </div>
        {cerrados.length > 0 ? (
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => setCerrados([])}>
            Restaurar avisos
          </button>
        ) : null}
      </Variante>
    </>
  );
}
