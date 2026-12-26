"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { Buscador } from "@/components/formularios/buscador";

export function Filtro() {
  const [texto, setTexto] = useState("");
  return (
    <div className="w-full max-w-sm">
      <Buscador etiqueta="Buscar tareas" valor={texto} onCambio={setTexto} placeholder="Buscar por título…" />
    </div>
  );
}

export function DeCampo() {
  const [texto, setTexto] = useState("Acme");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-buscador" etiqueta="Buscar cliente">
        <Buscador id="d-buscador" variante="campo" valor={texto} onCambio={setTexto} placeholder="Nombre o correo…" />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-buscador-error" etiqueta="Buscar persona" error="Escribe al menos 3 letras.">
        <Buscador id="d-buscador-error" variante="campo" valor="an" onCambio={() => {}} />
      </Campo>
      <Campo id="d-buscador-off" etiqueta="Buscar archivo">
        <Buscador id="d-buscador-off" variante="campo" valor="" onCambio={() => {}} disabled />
      </Campo>
    </div>
  );
}
