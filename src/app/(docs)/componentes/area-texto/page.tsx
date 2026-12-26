import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Crece, Estados, Fija } from "@/app/(docs)/componentes/area-texto/demos";

const CODIGO = `import { AreaTexto } from "khipu-design-system/formularios/entrada";

<AreaTexto id="descripcion" autoAjuste maxFilas={6} contador maxLength={250} />`;

export default function AreaTextoPage() {
  return (
    <PaginaComponente slug="area-texto" modulo="formularios/entrada" seccion={"Área de texto que crece y contador (`formularios/entrada`)"} codigo={CODIGO}>
      <Variante titulo="Fija y opcional">
        <Fija />
      </Variante>
      <Variante titulo="Crece y cuenta">
        <Crece />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
