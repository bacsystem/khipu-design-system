import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/lista-datos/demo";

const CODIGO = `import { ListaDatos } from "khipu-design-system/datos/lista-datos";

<ListaDatos
  columnas={2}
  datos={[
    { etiqueta: "Cliente", valor: "Acme" },
    { etiqueta: "Código", valor: "CLI-0042", mono: true },
  ]}
/>`;

export default function ListaDatosPage() {
  return (
    <PaginaComponente slug="lista-datos" modulo="datos/lista-datos" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
