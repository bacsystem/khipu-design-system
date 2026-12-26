import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConGrupos, Estados, Multiple } from "@/app/(docs)/componentes/select/demos";

const CODIGO = `import { SelectCampo } from "khipu-design-system/formularios/select-campo";

<SelectCampo id="zona" valor={zona} onCambio={setZona} opciones={[{ value: "lima", label: "Lima" }]} />`;

export default function SelectPage() {
  return (
    <PaginaComponente slug="select" modulo="formularios/select-campo" seccion={"Selección múltiple (`formularios/select-campo`, `formularios/combobox`, `formularios/chip-quitable`)"} codigo={CODIGO}>
      <Variante titulo="Con grupos">
        <ConGrupos />
      </Variante>
      <Variante titulo="Múltiple y sin elegir">
        <Multiple />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
