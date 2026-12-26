import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Ingles, Simple } from "@/app/(docs)/componentes/mes/demos";

const CODIGO = `import { EntradaMes } from "khipu-design-system/formularios/entrada-mes";

<EntradaMes id="periodo" valor={mes} onCambio={setMes} min="2025-03" max="2026-12" limpiable />`;

export default function MesPage() {
  return (
    <PaginaComponente slug="mes" modulo="formularios/entrada-mes" seccion={"Fechas"} codigo={CODIGO}>
      <Variante titulo="Elegir un mes">
        <Simple />
      </Variante>
      <Variante titulo="En inglés">
        <Ingles />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
