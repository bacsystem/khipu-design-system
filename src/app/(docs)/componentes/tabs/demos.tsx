"use client";

import { useState } from "react";
import { Tabs } from "@/components/navegacion/tabs";

const texto = (t: string) => <p className="text-control text-muted-foreground">{t}</p>;

export function PestanasDeLinea() {
  return (
    <div className="w-full">
      <Tabs
        etiqueta="Proyecto"
        items={[
          { id: "resumen", etiqueta: "Resumen" },
          { id: "tareas", etiqueta: "Tareas", contador: 3 },
          { id: "archivos", etiqueta: "Archivos", disabled: true },
        ]}
        paneles={{ resumen: texto("El estado del proyecto."), tareas: texto("Tres tareas abiertas.") }}
      />
    </div>
  );
}

export function PestanasSegmentadas() {
  return (
    <div className="w-full">
      <Tabs
        estilo="segmentado"
        etiqueta="Estado de las tareas"
        items={[
          { id: "todas", etiqueta: "Todas", contador: 24 },
          { id: "vencidas", etiqueta: "Vencidas", contador: 2, tonoContador: "error" },
          { id: "listas", etiqueta: "Listas", contador: 18, tonoContador: "ok" },
          { id: "revision", etiqueta: "En revisión", contador: 4, tonoContador: "info" },
        ]}
      />
    </div>
  );
}

export function PestanasVerticales() {
  return (
    <div className="w-full">
      <Tabs
        orientacion="vertical"
        etiqueta="Configuración del equipo"
        items={[
          { id: "general", etiqueta: "General" },
          { id: "miembros", etiqueta: "Miembros", contador: 8 },
          { id: "avisos", etiqueta: "Avisos", contador: "Revisar", tonoContador: "aviso" },
        ]}
        paneles={{ general: texto("Nombre e imagen del equipo."), miembros: texto("Quién pertenece al equipo."), avisos: texto("Qué se notifica y a quién.") }}
      />
    </div>
  );
}

/** Sin paneles propios: la app pinta el contenido según `valor` y la tira lo declara con `controla`. */
export function PestanasTiraSola() {
  const [bandeja, setBandeja] = useState("borradores");
  return (
    <div className="grid w-full gap-3">
      <Tabs
        estilo="segmentado"
        etiqueta="Bandeja"
        valor={bandeja}
        onCambio={setBandeja}
        controla="tabs-bandeja"
        items={[
          { id: "borradores", etiqueta: "Borradores", contador: 4 },
          { id: "enviados", etiqueta: "Enviados" },
        ]}
      />
      <div role="tabpanel" id="tabs-bandeja" aria-label="Contenido de la bandeja">
        {texto(bandeja === "borradores" ? "Cuatro borradores sin enviar." : "Mensajes ya enviados.")}
      </div>
    </div>
  );
}
