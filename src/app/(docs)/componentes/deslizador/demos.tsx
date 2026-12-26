"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { Deslizador } from "@/components/formularios/deslizador";

export function Simple() {
  const [volumen, setVolumen] = useState(40);
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-deslizador" etiqueta="Volumen">
        <Deslizador id="d-deslizador" etiqueta="Volumen" valor={volumen} onCambio={(v) => setVolumen(v as number)} formato={(v) => `${v}%`} />
      </Campo>
    </div>
  );
}

export function Rango() {
  const [horas, setHoras] = useState<[number, number]>([9, 18]);
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-deslizador-rango" etiqueta="Horario de atención">
        <Deslizador id="d-deslizador-rango" etiqueta="Hora" valor={horas} onCambio={(v) => setHoras(v as [number, number])} min={0} max={24} formato={(v) => `${v} h`} />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-deslizador-error" etiqueta="Cupo" error="Supera el cupo disponible.">
        <Deslizador id="d-deslizador-error" etiqueta="Cupo" valor={90} onCambio={() => {}} />
      </Campo>
      <Campo id="d-deslizador-off" etiqueta="Brillo">
        <Deslizador id="d-deslizador-off" etiqueta="Brillo" valor={60} onCambio={() => {}} disabled />
      </Campo>
    </div>
  );
}
