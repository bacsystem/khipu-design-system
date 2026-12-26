"use client";

import { useState } from "react";
import { PanelApariencia } from "@/components/nav/panel-apariencia";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function PanelDeMuestra() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Abrir apariencia
      </button>
      <PanelApariencia open={abierto} onOpenChange={setAbierto} />
    </>
  );
}
