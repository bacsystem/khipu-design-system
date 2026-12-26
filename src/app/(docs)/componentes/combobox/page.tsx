import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Multiple, Simple } from "@/app/(docs)/componentes/combobox/demos";

const CODIGO = `import { Combobox } from "khipu-design-system/formularios/combobox";

<Combobox id="cliente" valor={cliente} onCambio={setCliente} items={[{ value: "acme", label: "Acme", detalle: "Lima" }]} />`;

export default function ComboboxPage() {
  return (
    <PaginaComponente slug="combobox" modulo="formularios/combobox" seccion={"Selección múltiple (`formularios/select-campo`, `formularios/combobox`, `formularios/chip-quitable`)"} codigo={CODIGO}>
      <Variante titulo="Simple con detalle">
        <Simple />
      </Variante>
      <Variante titulo="Múltiple">
        <Multiple />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
