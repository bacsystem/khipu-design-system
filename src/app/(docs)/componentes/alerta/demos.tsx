"use client";

import { useState } from "react";
import { Alerta } from "@/components/feedback/alerta";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function AlertasInteractivas() {
  const [visible, setVisible] = useState(true);
  return (
    <div className="grid w-full justify-items-start gap-2">
      <Alerta tono="aviso" className="w-full" accion={<button type="button" className={ACCION_SECUNDARIA}>Ver planes</button>}>
        Quedan 3 días de prueba.
      </Alerta>
      {visible ? (
        <Alerta tono="info" titulo="Novedad" className="w-full" onCerrar={() => setVisible(false)}>
          Ya puedes invitar a tu equipo.
        </Alerta>
      ) : (
        <button type="button" className={ACCION_SECUNDARIA} onClick={() => setVisible(true)}>
          Mostrar otra vez
        </button>
      )}
    </div>
  );
}
