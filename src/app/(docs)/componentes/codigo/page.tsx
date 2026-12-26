import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Cuatro, Seis } from "@/app/(docs)/componentes/codigo/demos";

const CODIGO = `import { Campo } from "khipu-design-system/formularios/campo";
import { CampoCodigo } from "khipu-design-system/formularios/campo-codigo";

<Campo id="codigo" etiqueta="Código de verificación">
  <CampoCodigo id="codigo" valor={codigo} onCambio={setCodigo} onCompleto={enviar} />
</Campo>`;

export default function CodigoPage() {
  return (
    <PaginaComponente slug="codigo" modulo="formularios/campo-codigo" seccion={"Código de verificación (`formularios/campo-codigo`)"} codigo={CODIGO}>
      <Variante titulo="Seis dígitos">
        <Seis />
      </Variante>
      <Variante titulo="Cuatro dígitos: error y deshabilitado">
        <Cuatro />
      </Variante>
    </PaginaComponente>
  );
}
