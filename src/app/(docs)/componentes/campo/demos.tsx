"use client";

import { Campo, Entrada, Formulario } from "@/components/formularios/campo";

export function ConAyuda() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-campo-ayuda" etiqueta="Nombre del proyecto" ayuda="Hasta 40 caracteres">
        <Entrada id="d-campo-ayuda" maxLength={40} placeholder="Acme web" />
      </Campo>
      <Campo id="d-campo-opcional" etiqueta="Alias" opcional>
        <Entrada id="d-campo-opcional" />
      </Campo>
    </div>
  );
}

export function ConError() {
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-campo-error" etiqueta="Correo" error="Escribe un correo válido.">
        <Entrada id="d-campo-error" type="email" defaultValue="ana@" />
      </Campo>
    </div>
  );
}

export function EnColumnas() {
  return (
    <Formulario className="w-full" onSubmit={(e) => e.preventDefault()}>
      <Campo id="d-campo-nombre" etiqueta="Nombre">
        <Entrada id="d-campo-nombre" defaultValue="Ana Quispe" />
      </Campo>
      <Campo id="d-campo-cargo" etiqueta="Cargo">
        <Entrada id="d-campo-cargo" defaultValue="Diseño" />
      </Campo>
    </Formulario>
  );
}
