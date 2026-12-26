import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/paginacion/demo";

const CODIGO = `import { PieTabla } from "khipu-design-system/patrones/pie-tabla";

<PieTabla
  desde={1}
  hasta={10}
  total={96}
  unidad="clientes"
  porPagina={porPagina}
  onPorPagina={setPorPagina}
  pagina={pagina}
  ultimaPagina={10}
  onPagina={setPagina}
/>`;

export default function PaginacionPage() {
  return (
    <PaginaComponente slug="paginacion" modulo={["ui/pagination", "patrones/pie-tabla", "ui/selector-por-pagina"]} codigo={CODIGO} seccion="12. Tablas (`ui/table.tsx` + patrón de página)">
      <Demo />
    </PaginaComponente>
  );
}
