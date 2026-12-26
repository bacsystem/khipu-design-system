"use client";

import { CheckCircleIcon, SealCheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { BurbujaCharla } from "@/components/patrones/burbuja";
import { ChipFlotante } from "@/components/patrones/chip-flotante";
import { BOTON_SECUNDARIO } from "@/lib/estilos";

const FRASES = ["¡Hola! Soy tu asistente.", "Hoy toca revisar las tareas…", "¡Todo al día!"];

export function Charla() {
  const [avance, setAvance] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-4 pb-6">
      <BurbujaCharla frases={FRASES} avance={avance} />
      <button type="button" className={BOTON_SECUNDARIO} onClick={() => setAvance((n) => n + 1)}>
        Siguiente frase
      </button>
    </div>
  );
}

export function Chips() {
  const [pulso, setPulso] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ChipFlotante icon={CheckCircleIcon} pulso={pulso}>
        Tarea completada
      </ChipFlotante>
      <ChipFlotante icon={SealCheckIcon} destacado desfase={2}>
        Nivel 3
      </ChipFlotante>
      <ChipFlotante desfase={4}>Sin icono</ChipFlotante>
      <button type="button" className={BOTON_SECUNDARIO} onClick={() => setPulso((n) => n + 1)}>
        Hacer latir
      </button>
    </div>
  );
}
