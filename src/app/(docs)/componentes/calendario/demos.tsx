"use client";

import { useState } from "react";
import { Calendario } from "@/components/formularios/calendario";
import type { RangoFechas } from "@/components/formularios/entrada-rango-fechas";

export function Fecha() {
  const [fecha, setFecha] = useState("2026-09-15");
  return (
    <div className="grid gap-2">
      <Calendario valor={fecha} onElegir={setFecha} />
      <p className="text-etiqueta text-muted-foreground">Valor: {fecha}</p>
    </div>
  );
}

export function Tramo() {
  const [rango, setRango] = useState<RangoFechas>({ desde: "2026-09-10", hasta: "2026-09-18" });
  return (
    <div className="grid gap-2">
      <Calendario modo="rango" meses={2} valor={rango} onElegir={setRango} />
      <p className="text-etiqueta text-muted-foreground">
        Valor: {rango.desde ?? "…"} a {rango.hasta ?? "…"}
      </p>
    </div>
  );
}

export function Limites() {
  const [fecha, setFecha] = useState("2026-09-15");
  return <Calendario locale="en" valor={fecha} onElegir={setFecha} min="2026-09-07" max="2026-09-25" conHoy={false} />;
}
