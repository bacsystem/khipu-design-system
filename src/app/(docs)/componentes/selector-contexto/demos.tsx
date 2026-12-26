"use client";

import { useState } from "react";
import { SelectorContexto } from "@/components/nav/selector-contexto";

const EQUIPOS = [
  { id: "estudio", nombre: "Acme Studio", detalle: "Plan equipo" },
  { id: "laboratorio", nombre: "Acme Labs", detalle: "Plan gratuito" },
];

function Selector({ espera }: { espera: number }) {
  const [activo, setActivo] = useState("estudio");
  return (
    <div className="w-64 max-w-full">
      <SelectorContexto
        etiqueta="Cambiar de equipo"
        items={EQUIPOS}
        activoId={activo}
        onCambio={async (id) => {
          await new Promise((resolver) => setTimeout(resolver, espera));
          setActivo(id);
        }}
      />
    </div>
  );
}

export const EquipoActivo = () => <Selector espera={0} />;

/** Mientras `onCambio` no resuelve, el disparador se atenúa y no admite otro cambio. */
export const EquipoConEspera = () => <Selector espera={1500} />;
