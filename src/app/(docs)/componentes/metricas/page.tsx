import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/metricas/demo";

const CODIGO = `import { Kpi } from "khipu-design-system/datos/kpi";
import { FilaMetricas, Metrica } from "khipu-design-system/patrones/metricas";

<FilaMetricas columnas={2}>
  <Kpi etiqueta="Visitas" valor="12,480" variacion={12.4} serie={[42, 48, 45, 60]} />
  <Kpi etiqueta="Entregas a tiempo" tono="ok" valorConTono valor="82" sufijo="%" />
  <Metrica etiqueta="Tareas abiertas" sufijo="/ 40">12</Metrica>
</FilaMetricas>`;

export default function MetricasPage() {
  return (
    <PaginaComponente slug="metricas" modulo={["patrones/metricas", "datos/kpi"]} codigo={CODIGO} seccion="Tarjetas de métrica">
      <Demo />
    </PaginaComponente>
  );
}
