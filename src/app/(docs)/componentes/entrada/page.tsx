import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Texto } from "@/app/(docs)/componentes/entrada/demos";

const CODIGO = `import { Entrada } from "khipu-design-system/formularios/entrada";

<Entrada id="sku" mono placeholder="PRD-0042" />`;

export default function EntradaPage() {
  return (
    <PaginaComponente slug="entrada" modulo="formularios/entrada" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Texto">
        <Texto />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
