import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Lista } from "@/app/(docs)/componentes/chip-quitable/demos";

const CODIGO = `import { ChipQuitable } from "khipu-design-system/formularios/chip-quitable";

<ChipQuitable etiquetaQuitar="Quitar Lima" onQuitar={quitar}>Lima</ChipQuitable>`;

export default function ChipQuitablePage() {
  return (
    <PaginaComponente slug="chip-quitable" modulo="formularios/chip-quitable" seccion={"Selección múltiple (`formularios/select-campo`, `formularios/combobox`, `formularios/chip-quitable`)"} codigo={CODIGO}>
      <Variante titulo="Quitar valores">
        <Lista />
      </Variante>
      <Variante titulo="Deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
