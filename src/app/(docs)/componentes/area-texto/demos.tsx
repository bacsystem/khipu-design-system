"use client";

import { AreaTexto, Campo } from "@/components/formularios/campo";

export function Fija() {
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-area" etiqueta="Observaciones" opcional>
        <AreaTexto id="d-area" placeholder="Notas internas…" />
      </Campo>
    </div>
  );
}

export function Crece() {
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-area-crece" etiqueta="Descripción" ayuda="Crece hasta 6 líneas">
        <AreaTexto id="d-area-crece" autoAjuste maxFilas={6} contador maxLength={250} placeholder="De qué trata la tarea" />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-area-error" etiqueta="Motivo" error="Cuéntanos al menos una línea.">
        <AreaTexto id="d-area-error" />
      </Campo>
      <Campo id="d-area-off" etiqueta="Historial">
        <AreaTexto id="d-area-off" defaultValue="Creada por Ana Quispe." disabled />
      </Campo>
    </div>
  );
}
