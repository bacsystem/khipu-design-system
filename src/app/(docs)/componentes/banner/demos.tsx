"use client";

import { useState } from "react";
import { Banner } from "@/components/feedback/banner";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function BannerInteractivo() {
  const [visible, setVisible] = useState(true);
  if (!visible)
    return (
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setVisible(true)}>
        Mostrar otra vez
      </button>
    );
  return (
    <div className="w-full">
      <Banner tono="aviso" accion={<button type="button" className={ACCION_SECUNDARIA}>Actualizar</button>} onCerrar={() => setVisible(false)}>
        Hay una versión nueva de la aplicación.
      </Banner>
    </div>
  );
}
