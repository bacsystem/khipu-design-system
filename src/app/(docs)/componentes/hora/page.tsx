import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Simple, Turno } from "@/app/(docs)/componentes/hora/demos";

const CODIGO = `import { EntradaHora } from "khipu-design-system/formularios/entrada-hora";

<EntradaHora id="inicio" valor={hora} onCambio={setHora} paso={15} limpiable />`;

export default function HoraPage() {
  return (
    <PaginaComponente slug="hora" modulo="formularios/entrada-hora" seccion={"Horas (`formularios/entrada-hora`, `formularios/entrada-fecha-hora`)"} codigo={CODIGO}>
      <Variante titulo="Teclear o elegir">
        <Simple />
      </Variante>
      <Variante titulo="12 horas con mínimo y máximo">
        <Turno />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
