"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { StepperNumerico } from "@/components/formularios/stepper-numerico";

export function Limites() {
  const [personas, setPersonas] = useState<number | null>(3);
  return (
    <Campo id="d-stepper" etiqueta="Personas" ayuda="De 1 a 12">
      <StepperNumerico id="d-stepper" valor={personas} onCambio={setPersonas} min={1} max={12} decimales={0} />
    </Campo>
  );
}

export function Decimales() {
  const [peso, setPeso] = useState<number | null>(2.5);
  return (
    <Campo id="d-stepper-peso" etiqueta="Peso (kg)">
      <StepperNumerico id="d-stepper-peso" valor={peso} onCambio={setPeso} min={0} paso="any" />
    </Campo>
  );
}

export function Estados() {
  return (
    <>
      <Campo id="d-stepper-error" etiqueta="Entradas" error="No quedan tantas.">
        <StepperNumerico id="d-stepper-error" valor={9} onCambio={() => {}} />
      </Campo>
      <Campo id="d-stepper-off" etiqueta="Licencias">
        <StepperNumerico id="d-stepper-off" valor={5} onCambio={() => {}} disabled />
      </Campo>
    </>
  );
}
