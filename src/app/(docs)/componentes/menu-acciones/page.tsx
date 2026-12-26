import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/menu-acciones/demo";

const CODIGO = `import { MenuAcciones } from "khipu-design-system/navegacion/menu-acciones";

<MenuAcciones
  etiqueta="Acciones de Informe anual"
  acciones={[
    { label: "Abrir", onClick: abrir },
    { label: "Exportar", hijos: [{ label: "PDF", onClick: exportar }] },
    { label: "Eliminar", destructiva: true, separador: true, onClick: eliminar },
  ]}
/>`;

export default function MenuAccionesPage() {
  return (
    <PaginaComponente slug="menu-acciones" modulo="navegacion/menu-acciones" codigo={CODIGO} seccion="Submenús (`ui/menu`, `navegacion/menu-acciones`)">
      <Demo />
    </PaginaComponente>
  );
}
