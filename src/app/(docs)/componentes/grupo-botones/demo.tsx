"use client";

import { ListIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { GrupoBotones } from "@/components/ui/grupo-botones";

export function Demo() {
  const [vista, setVista] = useState<"lista" | "tarjetas">("lista");
  const [filtro, setFiltro] = useState<("activos" | "pausados" | "archivados")[]>(["activos"]);
  return (
    <>
      <Variante titulo="Una sola opción">
        <GrupoBotones
          etiqueta="Vista de la lista"
          valor={vista}
          onCambio={setVista}
          opciones={[
            { valor: "lista", etiqueta: "Lista", icon: <ListIcon className="size-3.5" /> },
            { valor: "tarjetas", etiqueta: "Tarjetas", icon: <SquaresFourIcon className="size-3.5" /> },
          ]}
        />
      </Variante>
      <Variante titulo="Varias opciones">
        <GrupoBotones
          multiple
          etiqueta="Filtrar proyectos por estado"
          valor={filtro}
          onCambio={setFiltro}
          opciones={[
            { valor: "activos", etiqueta: "Activos" },
            { valor: "pausados", etiqueta: "Pausados" },
            { valor: "archivados", etiqueta: "Archivados" },
          ]}
        />
        <span role="status" className="self-center text-etiqueta text-muted-foreground">
          {filtro.length === 0 ? "Sin filtro" : `Filtrando: ${filtro.join(", ")}`}
        </span>
      </Variante>
      <Variante titulo="Compacto y opción deshabilitada">
        <GrupoBotones
          tamano="sm"
          etiqueta="Periodo"
          defaultValor="semana"
          opciones={[
            { valor: "dia", etiqueta: "Día" },
            { valor: "semana", etiqueta: "Semana" },
            { valor: "anio", etiqueta: "Año", disabled: true },
          ]}
        />
      </Variante>
    </>
  );
}
