"use client";

import { useState } from "react";
import { ChipQuitable } from "@/components/formularios/chip-quitable";

export function Lista() {
  const [etiquetas, setEtiquetas] = useState(["Diseño", "Producto", "Soporte"]);
  return (
    <div className="flex flex-wrap gap-2">
      {etiquetas.map((e) => (
        <ChipQuitable key={e} etiquetaQuitar={`Quitar ${e}`} onQuitar={() => setEtiquetas((actuales) => actuales.filter((x) => x !== e))}>
          {e}
        </ChipQuitable>
      ))}
    </div>
  );
}

export function Estados() {
  return (
    <ChipQuitable etiquetaQuitar="Quitar Archivado" disabled>
      Archivado
    </ChipQuitable>
  );
}
