import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/graficos/demo";

const CODIGO = `import { GraficoBarras } from "khipu-design-system/datos/grafico";

<GraficoBarras
  titulo="Visitas por mes"
  categorias={["Ene", "Feb", "Mar"]}
  series={[{ nombre: "Visitas", valores: [820, 932, 901] }]}
/>`;

export default function GraficosPage() {
  return (
    <PaginaComponente slug="graficos" modulo="datos/grafico" codigo={CODIGO} seccion="Gráficos">
      <Demo />
    </PaginaComponente>
  );
}
