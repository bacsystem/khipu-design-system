import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Libre } from "@/app/(docs)/componentes/autocomplete/demos";

const CODIGO = `import { Autocomplete } from "khipu-design-system/formularios/autocomplete";

<Autocomplete id="producto" valor={producto} onCambio={setProducto} items={["Silla", "Escritorio"]} />`;

export default function AutocompletePage() {
  return (
    <PaginaComponente slug="autocomplete" modulo="formularios/autocomplete" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Texto libre con sugerencias">
        <Libre />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
