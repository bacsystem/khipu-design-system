"use client";

import { XCircleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Alerta } from "@/components/feedback/alerta";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";
import { BotonCerrar } from "@/components/ui/boton-cerrar";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

const AVISOS = [
  { tono: "info", texto: "Los documentos emitidos aquí no tienen validez tributaria." },
  { tono: "ok", texto: "Credenciales verificadas correctamente." },
  { tono: "aviso", texto: "El certificado vence en 21 días: renuévalo antes de que venza para no interrumpir las emisiones." },
  { tono: "error", texto: "El último envío fue rechazado." },
] as const;

/** Galería: los dos tamaños de `BotonCerrar` y la `Alerta` descartable en sus cuatro tonos (con `heredarColor`). */
export function DemoBotonCerrar({ className, style }: { className: string; style: React.CSSProperties }) {
  const [cerrados, setCerrados] = useState<string[]>([]);
  return (
    <section className={className} style={style}>
      <CabeceraSeccion icon={XCircleIcon} titulo="Botón de cerrar" subtitulo="boton-cerrar · 32 px y compacto · alerta descartable" conBorde={false} className="px-0 py-0" />
      <div className="flex items-center gap-4">
        <BotonCerrar etiqueta="Cerrar (32 px)" />
        <BotonCerrar etiqueta="Cerrar (compacto)" tamano="sm" />
      </div>
      <div className="grid gap-2">
        {AVISOS.filter((aviso) => !cerrados.includes(aviso.tono)).map((aviso) => (
          <Alerta
            key={aviso.tono}
            tono={aviso.tono}
            accion={aviso.tono === "aviso" ? <button type="button" className={ACCION_SECUNDARIA}>Renovar</button> : undefined}
            onCerrar={() => setCerrados((c) => [...c, aviso.tono])}
          >
            {aviso.texto}
          </Alerta>
        ))}
      </div>
      {cerrados.length > 0 ? (
        <button type="button" className={`${ACCION_SECUNDARIA} justify-self-start`} onClick={() => setCerrados([])}>
          Restaurar avisos
        </button>
      ) : null}
    </section>
  );
}
