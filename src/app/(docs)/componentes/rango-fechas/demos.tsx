"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaRangoFechas, type RangoFechas } from "@/components/formularios/entrada-rango-fechas";

export function Simple() {
  const [rango, setRango] = useState<RangoFechas>({ desde: "2026-09-01", hasta: "2026-09-15" });
  return (
    <Campo id="d-rango" etiqueta="Período">
      <EntradaRangoFechas id="d-rango" valor={rango} onCambio={setRango} />
    </Campo>
  );
}

export function Ingles() {
  const [rango, setRango] = useState<RangoFechas>({ desde: "2026-09-01", hasta: "2026-09-15" });
  return (
    <Campo id="d-rango-en" etiqueta="Date range (locale en)" ayuda="max es el 30 Set 2026: un atajo que llega más allá queda deshabilitado">
      <EntradaRangoFechas id="d-rango-en" locale="en" valor={rango} onCambio={setRango} max="2026-09-30" />
    </Campo>
  );
}

export function Estados() {
  return (
    <>
      <Campo id="d-rango-error" etiqueta="Vacaciones" error="Indica ambas fechas.">
        <EntradaRangoFechas id="d-rango-error" valor={{}} onCambio={() => {}} />
      </Campo>
      <Campo id="d-rango-off" etiqueta="Trimestre cerrado">
        <EntradaRangoFechas id="d-rango-off" valor={{ desde: "2026-04-01", hasta: "2026-06-30" }} onCambio={() => {}} disabled />
      </Campo>
    </>
  );
}
