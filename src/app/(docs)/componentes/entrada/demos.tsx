"use client";

import { Campo, Entrada } from "@/components/formularios/campo";

export function Texto() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-entrada-texto" etiqueta="Nombre">
        <Entrada id="d-entrada-texto" placeholder="Ana Quispe" />
      </Campo>
      <Campo id="d-entrada-mono" etiqueta="Código de producto" ayuda="Con mono, para códigos">
        <Entrada id="d-entrada-mono" mono placeholder="PRD-0042" />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-entrada-error" etiqueta="Teléfono" error="Faltan dígitos.">
        <Entrada id="d-entrada-error" inputMode="tel" defaultValue="90012" />
      </Campo>
      <Campo id="d-entrada-off" etiqueta="Organización">
        <Entrada id="d-entrada-off" defaultValue="Acme" disabled />
      </Campo>
    </div>
  );
}
