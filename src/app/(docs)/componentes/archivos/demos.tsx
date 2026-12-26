"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { ZonaArchivos } from "@/components/formularios/zona-archivos";

export function Basica() {
  const [archivo, setArchivo] = useState<File | null>(null);
  return (
    <div className="w-full">
      <Campo id="d-archivo" etiqueta="Imagen del proyecto" ayuda="PNG o JPG">
        <ZonaArchivos id="d-archivo" archivo={archivo} onCambio={setArchivo} accept=".png,.jpg" ayuda="Máx. 2 MB" />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full gap-4">
      <Campo id="d-archivo-error" etiqueta="Contrato" error="Adjunta el contrato firmado.">
        <ZonaArchivos id="d-archivo-error" archivo={null} onCambio={() => {}} accept=".pdf" />
      </Campo>
      <Campo id="d-archivo-off" etiqueta="Anexos">
        <ZonaArchivos id="d-archivo-off" archivo={null} onCambio={() => {}} disabled />
      </Campo>
    </div>
  );
}
