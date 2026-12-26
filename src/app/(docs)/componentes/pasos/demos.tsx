"use client";

import { useState } from "react";
import { Pasos } from "@/components/navegacion/pasos";
import { BOTON_SECUNDARIO } from "@/lib/estilos";

const PASOS = [{ titulo: "Cuenta", descripcion: "Nombre y correo" }, { titulo: "Equipo", descripcion: "Invitaciones" }, { titulo: "Listo" }];

export function PasosConBotones() {
  const [actual, setActual] = useState(1);
  return (
    <div className="grid w-full justify-items-start gap-3">
      <Pasos actual={actual} pasos={PASOS} className="w-full" />
      <div className="flex gap-2">
        <button type="button" className={BOTON_SECUNDARIO} disabled={actual === 0} onClick={() => setActual((n) => n - 1)}>
          Atrás
        </button>
        <button type="button" className={BOTON_SECUNDARIO} disabled={actual === PASOS.length - 1} onClick={() => setActual((n) => n + 1)}>
          Siguiente
        </button>
      </div>
    </div>
  );
}
