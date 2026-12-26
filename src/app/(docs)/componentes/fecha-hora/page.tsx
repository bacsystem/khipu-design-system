import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Cita, Estados } from "@/app/(docs)/componentes/fecha-hora/demos";

const CODIGO = `import { EntradaFechaHora } from "khipu-design-system/formularios/entrada-fecha-hora";

<EntradaFechaHora id="cita" valor={cita} onCambio={setCita} limpiable />`;

export default function FechaHoraPage() {
  return (
    <PaginaComponente slug="fecha-hora" modulo="formularios/entrada-fecha-hora" seccion={"Horas (`formularios/entrada-hora`, `formularios/entrada-fecha-hora`)"} codigo={CODIGO}>
      <Variante titulo="Con mínimo y máximo">
        <Cita />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
