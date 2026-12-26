"use client";

import { useEffect, useState } from "react";
import { FranjaCuentaRegresiva } from "@/components/patrones/franja-cuenta-regresiva";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

const SEGUNDOS = 30;

export function CuentaEnMarcha() {
  const [segundos, setSegundos] = useState(SEGUNDOS);
  const corriendo = segundos > 0;

  useEffect(() => {
    if (!corriendo) return;
    const reloj = setInterval(() => setSegundos((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(reloj);
  }, [corriendo]);

  return (
    <div className="grid w-full max-w-md justify-items-start gap-2">
      <FranjaCuentaRegresiva segundos={segundos} etiqueta="El enlace vence en:" className="w-full" />
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setSegundos(SEGUNDOS)}>
        Reiniciar
      </button>
    </div>
  );
}
