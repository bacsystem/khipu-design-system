"use client";

import { CheckSquareIcon, UsersIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { Kpi } from "@/components/datos/kpi";
import { FilaMetricas, Metrica } from "@/components/patrones/metricas";

export function Demo() {
  return (
    <>
      <Variante titulo="KPI con tendencia">
        <div className="w-full min-w-0">
          <FilaMetricas columnas={2}>
            <Kpi etiqueta="Visitas del mes" valor="12,480" variacion={12.4} serie={[42, 48, 45, 60, 58, 71, 80]} />
            <Kpi etiqueta="Errores" valor="4" variacion={-40} invertir serie={[9, 7, 8, 6, 5, 6, 4]} />
          </FilaMetricas>
        </div>
      </Variante>
      <Variante titulo="Métricas con tono, visual y pie">
        <div className="w-full min-w-0">
          <FilaMetricas columnas={2}>
            <Metrica etiqueta="Avance" icono={CheckSquareIcon} tono="ok" valorConTono sufijo="%" visual={{ tipo: "barra", valor: 82 }} pie={{ etiqueta: "Meta", valor: "75%" }}>
              82
            </Metrica>
            <Metrica etiqueta="Licencias en uso" icono={UsersIcon} tono="aviso" sufijo="/ 10" ayuda="Quedan 2" visual={{ tipo: "puntos", total: 10, marcados: 8 }}>
              8
            </Metrica>
            <Metrica etiqueta="Estado del servicio" texto destacada>
              Operativo
            </Metrica>
          </FilaMetricas>
        </div>
      </Variante>
      <Variante titulo="KPI con tono en el valor">
        <div className="w-full min-w-0">
          <FilaMetricas columnas={2}>
            <Kpi etiqueta="Entregas a tiempo" tono="ok" valorConTono valor="82" sufijo="%" ayuda="Por encima de la meta" pie={{ etiqueta: "Meta", valor: "75%" }} />
            <Kpi etiqueta="Atrasadas" tono="error" valorConTono valor="14" pie="Vence el viernes" />
          </FilaMetricas>
        </div>
      </Variante>
      <Variante titulo="Fila que se desliza en el móvil">
        <div className="w-full min-w-0">
          <FilaMetricas columnas={3} desplazable etiqueta="Indicadores del equipo">
            <Metrica etiqueta="Abiertas">12</Metrica>
            <Metrica etiqueta="En revisión">5</Metrica>
            <Metrica etiqueta="Cerradas">48</Metrica>
          </FilaMetricas>
        </div>
      </Variante>
    </>
  );
}
