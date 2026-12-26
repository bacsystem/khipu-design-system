import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/graficos/demo";

const CODIGO = `import { GraficoBarras } from "khipu-design-system/datos/grafico";

<GraficoBarras
  titulo="Visitas por mes"
  categorias={["Ene", "Feb", "Mar"]}
  series={[{ nombre: "Visitas", valores: [820, 932, 901] }]}
/>

{/* Sin tarjeta propia, dentro de otra: la nombra el título de la sección. */}
<p id="titulo-dias">Visitas por día</p>
<GraficoBarras
  plano
  etiquetadoPor="titulo-dias"
  categorias={["1", "2", "3"]}
  series={[{ nombre: "Visitas", valores: [3, 0, 5] }]}
  rotuloVisible={(i) => i !== 1}
  tituloDeCategoria={(i) => \`Día \${i + 1}\`}
/>`;

export default function GraficosPage() {
  return (
    <PaginaComponente slug="graficos" modulo="datos/grafico" codigo={CODIGO} seccion="Gráficos">
      <Demo />
    </PaginaComponente>
  );
}
