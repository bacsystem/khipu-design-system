"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { Combobox } from "@/components/formularios/combobox";

export function Simple() {
  const [cliente, setCliente] = useState<string | null>("acme");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-combo" etiqueta="Cliente" ayuda="Escribe para buscar">
        <Combobox
          id="d-combo"
          valor={cliente}
          onCambio={setCliente}
          items={[
            { value: "acme", label: "Acme", detalle: "Lima" },
            { value: "globex", label: "Globex", detalle: "Bogotá" },
            { value: "umbrella", label: "Umbrella", detalle: "Madrid" },
          ]}
        />
      </Campo>
    </div>
  );
}

export function Multiple() {
  const [sedes, setSedes] = useState<string[]>(["lima", "cusco", "piura"]);
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-combo-multiple" etiqueta="Sedes" ayuda="Dos chips y luego «+N»; Retroceso quita el último">
        <Combobox
          id="d-combo-multiple"
          multiple
          valor={sedes}
          onCambio={setSedes}
          placeholder="Elige sedes…"
          items={[
            { value: "lima", label: "Lima Centro" },
            { value: "arequipa", label: "Arequipa" },
            { value: "cusco", label: "Cusco" },
            { value: "piura", label: "Piura" },
          ]}
        />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-combo-error" etiqueta="Responsable" error="Elige una persona.">
        <Combobox id="d-combo-error" valor={null} onCambio={() => {}} items={[{ value: "ana", label: "Ana Quispe" }]} />
      </Campo>
      <Campo id="d-combo-off" etiqueta="Proyecto">
        <Combobox id="d-combo-off" valor="web" onCambio={() => {}} disabled items={[{ value: "web", label: "Sitio web" }]} />
      </Campo>
    </div>
  );
}
