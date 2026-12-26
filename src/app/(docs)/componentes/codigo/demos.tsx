"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { CampoCodigo } from "@/components/formularios/campo-codigo";

export function Seis() {
  const [codigo, setCodigo] = useState("");
  return (
    <Campo id="d-codigo" etiqueta="Código de verificación" ayuda="Pégalo entero o escríbelo; 000000 simula uno vencido" error={codigo === "000000" ? "El código no es válido o ya venció." : undefined}>
      <CampoCodigo id="d-codigo" valor={codigo} onCambio={setCodigo} />
    </Campo>
  );
}

export function Cuatro() {
  return (
    <>
      <Campo id="d-codigo-corto" etiqueta="PIN">
        <CampoCodigo id="d-codigo-corto" longitud={4} />
      </Campo>
      <Campo id="d-codigo-vencido" etiqueta="Código vencido" error="El código ya venció.">
        <CampoCodigo id="d-codigo-vencido" longitud={4} defaultValor="0000" />
      </Campo>
      <Campo id="d-codigo-off" etiqueta="Código usado">
        <CampoCodigo id="d-codigo-off" longitud={4} defaultValor="1234" disabled />
      </Campo>
    </>
  );
}
