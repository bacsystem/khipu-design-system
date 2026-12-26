"use client";

import { useState } from "react";
import { PanelQuitable } from "@/components/patrones/panel-quitable";
import { BOTON_SECUNDARIO } from "@/lib/estilos";

export function Recordatorio() {
  const [visible, setVisible] = useState(true);
  if (!visible)
    return (
      <button type="button" className={BOTON_SECUNDARIO} onClick={() => setVisible(true)}>
        + Recordatorio
      </button>
    );
  return (
    <PanelQuitable titulo="Recordatorio" etiquetaQuitar="Quitar recordatorio" onQuitar={() => setVisible(false)} className="w-full">
      <p className="text-control text-muted-foreground">Una sección opcional del formulario; la ✕ la quita.</p>
    </PanelQuitable>
  );
}
