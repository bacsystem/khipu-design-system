"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaMes } from "@/components/formularios/entrada-mes";

export function Simple() {
  const [mes, setMes] = useState("2026-09");
  return (
    <Campo id="d-mes" etiqueta="Período del informe" ayuda={`Valor: ${mes || "vacío"}`}>
      <EntradaMes id="d-mes" valor={mes} onCambio={setMes} min="2025-03" max="2026-12" limpiable nombre="periodo" />
    </Campo>
  );
}

export function Ingles() {
  const [mes, setMes] = useState("2026-09");
  return (
    <Campo id="d-mes-en" etiqueta="Month (locale en)">
      <EntradaMes id="d-mes-en" valor={mes} onCambio={setMes} locale="en" />
    </Campo>
  );
}

export function Estados() {
  return (
    <>
      <Campo id="d-mes-error" etiqueta="Desde" error="Elige un mes.">
        <EntradaMes id="d-mes-error" />
      </Campo>
      <Campo id="d-mes-off" etiqueta="Alta del plan">
        <EntradaMes id="d-mes-off" valor="2026-01" disabled />
      </Campo>
    </>
  );
}
