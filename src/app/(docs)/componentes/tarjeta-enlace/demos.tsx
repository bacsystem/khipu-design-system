"use client";

import { BuildingsIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { TarjetaEnlace } from "@/components/patrones/tarjeta-enlace";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

/** Con un control propio, que funciona por encima del enlace. */
export function TarjetaEnlaceConAccion() {
  const [fijada, setFijada] = useState(false);
  return (
    <TarjetaEnlace
      titulo="Acme Studio"
      descripcion="Equipo de diseño"
      icono={<BuildingsIcon />}
      href="#acme"
      accion={
        <button type="button" aria-pressed={fijada} className={ACCION_SECUNDARIA} onClick={() => setFijada((v) => !v)}>
          {fijada ? "Fijada" : "Fijar"}
        </button>
      }
    />
  );
}
