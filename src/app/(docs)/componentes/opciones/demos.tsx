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
    <GrupoOpciones
      nombre="plan"
      estilo="tarjetas"
      valor={plan}
      onCambio={setPlan}
      opciones={[
        { valor: "personal", etiqueta: "Personal", descripcion: "Para una persona" },
        { valor: "equipo", etiqueta: "Equipo", descripcion: "Con roles y permisos" },
      ]}
    />
  );
}

export function ConError() {
  return (
    <Campo id="d-opciones-error" etiqueta="Frecuencia" error="Elige una opción.">
      <GrupoOpciones id="d-opciones-error" nombre="frecuencia" opciones={[{ valor: "diaria", etiqueta: "Diaria" }, { valor: "semanal", etiqueta: "Semanal" }]} />
    </Campo>
  );
}
