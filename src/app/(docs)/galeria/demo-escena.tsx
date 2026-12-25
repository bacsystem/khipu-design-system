"use client";

import { CheckCircleIcon, LightbulbIcon, SealCheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { BurbujaCharla, Burbuja } from "@/components/patrones/burbuja";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";
import { ChipFlotante } from "@/components/patrones/chip-flotante";
import { BOTON_SECUNDARIO } from "@/lib/estilos";
import { PESO_ICONO } from "@/lib/iconos";

const FRASES = ["¡Hola! Soy tu asistente.", "Hoy toca revisar las series…", "¡Comprobante aceptado!"];

/** Galería: burbujas de diálogo y pensamiento, la burbuja que charla sola y los chips que flotan sobre una escena. */
export function DemoEscena({ className, style }: { className: string; style: React.CSSProperties }) {
  const [avance, setAvance] = useState(0);
  const [pulso, setPulso] = useState(0);
  return (
    <section className={className} style={style}>
      <CabeceraSeccion icon={LightbulbIcon} titulo="Escena ilustrada" subtitulo="burbuja de diálogo y de pensamiento · burbuja que charla · chip flotante" conBorde={false} className="px-0 py-0" />
      <div className="flex flex-wrap items-end gap-6 pb-6">
        <Burbuja cola="inicio">Diálogo, cola al inicio</Burbuja>
        <Burbuja cola="fin">Diálogo, cola al final</Burbuja>
        <Burbuja pensando>Pensamiento</Burbuja>
      </div>
      <div className="flex flex-wrap items-center gap-4 pb-6">
        <BurbujaCharla
          frases={FRASES}
          avance={avance}
          icono={
            <span className="mr-2 inline-grid size-7 place-items-center rounded-full bg-acento-2 align-middle text-acento-2-texto">
              <LightbulbIcon aria-hidden weight="fill" className="size-4" />
            </span>
          }
        />
        <button type="button" className={BOTON_SECUNDARIO} onClick={() => setAvance((n) => n + 1)}>
          Siguiente frase
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <ChipFlotante icon={CheckCircleIcon} pulso={pulso}>
          Respuesta correcta
        </ChipFlotante>
        <ChipFlotante icon={SealCheckIcon} destacado desfase={2}>
          Nota 16/20
        </ChipFlotante>
        <ChipFlotante desfase={4}>Sin icono</ChipFlotante>
        <button type="button" className={BOTON_SECUNDARIO} onClick={() => setPulso((n) => n + 1)}>
          <CheckCircleIcon aria-hidden weight={PESO_ICONO} className="size-4" />
          Hacer latir
        </button>
      </div>
    </section>
  );
}
