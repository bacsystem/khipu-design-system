"use client";

import { FolderIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ListaDatos } from "@/components/datos/lista-datos";
import { PanelLateral } from "@/components/navegacion/panel-lateral";
import { ACCION_SECUNDARIA, BOTON_PRIMARIO } from "@/lib/estilos";

export function DetalleEnPanel() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Abrir panel lateral
      </button>
      <PanelLateral
        open={abierto}
        onOpenChange={setAbierto}
        icon={FolderIcon}
        titulo="Proyecto Alfa"
        descripcion="En curso"
        pie={
          <button type="button" className={BOTON_PRIMARIO} onClick={() => setAbierto(false)}>
            Listo
          </button>
        }
      >
        <ListaDatos datos={[{ etiqueta: "Responsable", valor: "Rosa Quispe" }, { etiqueta: "Tareas", valor: "12 de 30" }]} />
      </PanelLateral>
    </>
  );
}
