"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { Autocomplete } from "@/components/formularios/autocomplete";

export function Libre() {
  const [producto, setProducto] = useState("");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-auto" etiqueta="Producto" ayuda="Sugiere del catálogo, pero acepta texto libre">
        <Autocomplete id="d-auto" valor={producto} onCambio={setProducto} placeholder="Escribe o elige uno…" items={["Silla ergonómica", "Escritorio de pie", "Lámpara de mesa", "Monitor de 27 pulgadas"]} />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-auto-error" etiqueta="Ciudad" error="Indica una ciudad.">
        <Autocomplete id="d-auto-error" items={["Lima", "Cusco"]} />
      </Campo>
      <Campo id="d-auto-off" etiqueta="País">
        <Autocomplete id="d-auto-off" items={["Perú"]} valor="Perú" disabled />
      </Campo>
    </div>
  );
}
