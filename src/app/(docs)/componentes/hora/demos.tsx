"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaHora } from "@/components/formularios/entrada-hora";

export function Simple() {
  const [hora, setHora] = useState("09:30");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-hora" etiqueta="Hora de inicio" ayuda={`Cada 15 min · valor: ${hora || "vacío"}`}>
        <EntradaHora id="d-hora" valor={hora} onCambio={setHora} paso={15} limpiable />
      </Campo>
    </div>
  );
}

export function Turno() {
  const [turno, setTurno] = useState("");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-turno" etiqueta="Turno (de 8 a. m. a 6 p. m.)" ayuda={`ciclo="12" · valor: ${turno || "vacío"}`}>
        <EntradaHora id="d-turno" valor={turno} onCambio={setTurno} ciclo="12" min="08:00" max="18:00" />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-hora-error" etiqueta="Cierre" error="Indica la hora de cierre.">
        <EntradaHora id="d-hora-error" />
      </Campo>
      <Campo id="d-hora-off" etiqueta="Apertura">
        <EntradaHora id="d-hora-off" valor="08:00" disabled />
      </Campo>
    </div>
  );
}
