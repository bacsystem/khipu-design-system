import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { DeCampo, Estados, Filtro } from "@/app/(docs)/componentes/buscador/demos";

const CODIGO = `import { Buscador } from "khipu-design-system/formularios/buscador";

<Buscador etiqueta="Buscar tareas" valor={texto} onCambio={setTexto} />`;

export default function BuscadorPage() {
  return (
    <PaginaComponente slug="buscador" modulo="formularios/buscador" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="En una barra de filtros">
        <Filtro />
      </Variante>
      <Variante titulo="Como campo de formulario">
        <DeCampo />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
