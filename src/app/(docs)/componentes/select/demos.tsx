"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { SelectCampo } from "@/components/formularios/select-campo";

export function ConGrupos() {
  const [zona, setZona] = useState("lima");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-select" etiqueta="Zona horaria">
        <SelectCampo
          id="d-select"
          valor={zona}
          onCambio={setZona}
          opciones={[
            { value: "lima", label: "Lima", grupo: "América" },
            { value: "bogota", label: "Bogotá", grupo: "América" },
            { value: "madrid", label: "Madrid", grupo: "Europa" },
          ]}
        />
      </Campo>
    </div>
  );
}

export function Multiple() {
  const [estados, setEstados] = useState<string[]>(["nuevo", "en-curso"]);
  const [prioridad, setPrioridad] = useState("");
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-select-multiple" etiqueta="Estados">
        <SelectCampo
          id="d-select-multiple"
          multiple
          valor={estados}
          onCambio={setEstados}
          placeholder="Todos los estados"
          opciones={[
            { value: "nuevo", label: "Nuevo" },
            { value: "en-curso", label: "En curso" },
            { value: "hecho", label: "Hecho" },
          ]}
        />
      </Campo>
      <Campo id="d-select-vacio" etiqueta="Prioridad" opcional>
        <SelectCampo id="d-select-vacio" valor={prioridad} onCambio={setPrioridad} placeholder="Sin prioridad" opciones={["Alta", "Media", "Baja"].map((p) => ({ value: p, label: p }))} />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-select-error" etiqueta="Equipo" error="Elige un equipo.">
        <SelectCampo id="d-select-error" valor="" onCambio={() => {}} placeholder="Sin equipo" opciones={[{ value: "a", label: "Diseño" }]} />
      </Campo>
      <Campo id="d-select-off" etiqueta="Plan">
        <SelectCampo id="d-select-off" valor="a" onCambio={() => {}} disabled opciones={[{ value: "a", label: "Equipo" }]} />
      </Campo>
    </div>
  );
}
