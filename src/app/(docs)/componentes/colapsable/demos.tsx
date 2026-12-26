"use client";

import { useState } from "react";
import { Colapsable } from "@/components/navegacion/colapsable";

export function ColapsableControlado() {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="grid w-full justify-items-start">
      <Colapsable titulo={abierto ? "Ocultar detalle" : "Ver detalle"} abierto={abierto} onCambio={setAbierto}>
        <p className="text-control text-muted-foreground">El estado lo lleva la aplicación.</p>
      </Colapsable>
    </div>
  );
}
