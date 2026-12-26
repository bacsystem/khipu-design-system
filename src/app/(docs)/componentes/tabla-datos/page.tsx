import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/tabla-datos/demo";

const CODIGO = `import { TablaDatos } from "khipu-design-system/datos/tabla-datos";

<TablaDatos
  columnas={[
    { id: "nombre", titulo: "Nombre", ordenable: true },
    { id: "tareas", titulo: "Tareas", ordenable: true, alinear: "derecha" },
  ]}
  filas={proyectos}
  clave={(p) => p.id}
  unidad="proyectos"
/>`;

export default function TablaDatosPage() {
  return (
    <PaginaComponente slug="tabla-datos" modulo="datos/tabla-datos" codigo={CODIGO} seccion="12. Tablas (`ui/table.tsx` + patrón de página)">
      <Demo />
    </PaginaComponente>
  );
}
