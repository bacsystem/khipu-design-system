"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaFecha } from "@/components/formularios/entrada-fecha";

export function Simple() {
  const [fecha, setFecha] = useState("2026-09-15");
  return (
    <Campo id="d-fecha" etiqueta="Fecha de entrega" ayuda={`Valor: ${fecha || "vacío"}`}>
      <EntradaFecha id="d-fecha" valor={fecha} onCambio={setFecha} limpiable />
    </Campo>
  );
}

export function Limites() {
  const [fecha, setFecha] = useState("2026-09-15");
  return (
    <>
      <Campo id="d-fecha-limites" etiqueta="Reserva" ayuda="Solo setiembre de 2026">
        <EntradaFecha id="d-fecha-limites" valor={fecha} onCambio={setFecha} min="2026-09-01" max="2026-09-30" />
      </Campo>
      <Campo id="d-fecha-en" etiqueta="Due date (locale en)">
        <EntradaFecha id="d-fecha-en" valor={fecha} onCambio={setFecha} locale="en" limpiable />
      </Campo>
    </>
  );
}

export function Estados() {
  return (
    <>
      <Campo id="d-fecha-error" etiqueta="Inicio" error="Elige una fecha.">
        <EntradaFecha id="d-fecha-error" />
      </Campo>
      <Campo id="d-fecha-off" etiqueta="Alta">
        <EntradaFecha id="d-fecha-off" valor="2026-09-01" disabled />
      </Campo>
    </>
  );
}
