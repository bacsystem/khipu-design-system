"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaFechaHora } from "@/components/formularios/entrada-fecha-hora";

export function Cita() {
  const [cita, setCita] = useState("2026-09-15T14:30");
  return (
    <Campo id="d-cita" etiqueta="Cita" ayuda={`Del 15 Set 09:00 al 30 Set 18:00 · valor: ${cita || "vacío"}`}>
      <EntradaFechaHora id="d-cita" valor={cita} onCambio={setCita} min="2026-09-15T09:00" max="2026-09-30T18:00" limpiable />
    </Campo>
  );
}

export function Estados() {
  return (
    <>
      <Campo id="d-cita-error" etiqueta="Publicación" error="Elige día y hora.">
        <EntradaFechaHora id="d-cita-error" />
      </Campo>
      <Campo id="d-cita-off" etiqueta="Creada">
        <EntradaFechaHora id="d-cita-off" valor="2026-09-01T08:00" disabled />
      </Campo>
    </>
  );
}
