"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { GrupoOpciones } from "@/components/formularios/opciones";

export function Lista() {
  const [aviso, setAviso] = useState<"todo" | "nada">("todo");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-opciones" etiqueta="Avisos">
        <GrupoOpciones id="d-opciones" nombre="avisos" valor={aviso} onCambio={setAviso} opciones={[{ valor: "todo", etiqueta: "Todos" }, { valor: "nada", etiqueta: "Ninguno" }]} />
      </Campo>
    </div>
  );
}

export function Tarjetas() {
  const [plan, setPlan] = useState<"personal" | "equipo">("equipo");
  return (
    <div className="w-full">
      <Campo id="d-opciones-plan" etiqueta="Plan">
        <GrupoOpciones
          id="d-opciones-plan"
          nombre="plan"
          estilo="tarjetas"
          valor={plan}
          onCambio={setPlan}
          opciones={[
            { valor: "personal", etiqueta: "Personal", descripcion: "Para una persona" },
            { valor: "equipo", etiqueta: "Equipo", descripcion: "Con roles y permisos" },
          ]}
        />
      </Campo>
    </div>
  );
}

export function Deshabilitada() {
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-opciones-off" etiqueta="Canal">
        <GrupoOpciones
          id="d-opciones-off"
          nombre="canal"
          defaultValor="correo"
          opciones={[
            { valor: "correo", etiqueta: "Correo" },
            { valor: "sms", etiqueta: "SMS", disabled: true },
          ]}
        />
      </Campo>
    </div>
  );
}

export function ConError() {
  return (
    <Campo id="d-opciones-error" etiqueta="Frecuencia" error="Elige una opción.">
      <GrupoOpciones id="d-opciones-error" nombre="frecuencia" opciones={[{ valor: "diaria", etiqueta: "Diaria" }, { valor: "semanal", etiqueta: "Semanal" }]} />
    </Campo>
  );
}
