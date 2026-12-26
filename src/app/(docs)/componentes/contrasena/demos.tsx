"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { Contrasena } from "@/components/formularios/contrasena";

export function Login() {
  const [clave, setClave] = useState("");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-clave" etiqueta="Contraseña">
        <Contrasena id="d-clave" valor={clave} onCambio={setClave} autoComplete="current-password" />
      </Campo>
    </div>
  );
}

export function Registro() {
  const [clave, setClave] = useState("");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-clave-nueva" etiqueta="Contraseña nueva">
        <Contrasena id="d-clave-nueva" valor={clave} onCambio={setClave} conFuerza autoComplete="new-password" />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-clave-error" etiqueta="Repite la contraseña" error="No coinciden.">
        <Contrasena id="d-clave-error" valor="abc12345" onCambio={() => {}} />
      </Campo>
      <Campo id="d-clave-off" etiqueta="Contraseña actual">
        <Contrasena id="d-clave-off" valor="" onCambio={() => {}} disabled />
      </Campo>
    </div>
  );
}
