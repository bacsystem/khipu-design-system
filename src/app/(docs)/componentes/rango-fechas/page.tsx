import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Ingles, Simple } from "@/app/(docs)/componentes/rango-fechas/demos";

const CODIGO = `import { EntradaRangoFechas } from "khipu-design-system/formularios/entrada-rango-fechas";

<EntradaRangoFechas id="periodo" valor={rango} onCambio={setRango} />`;

export default function RangoFechasPage() {
  return (
    <PaginaComponente slug="rango-fechas" modulo="formularios/entrada-rango-fechas" seccion={"Fechas"} codigo={CODIGO}>
      <Variante titulo="Desde y hasta, con atajos">
        <Simple />
      </Variante>
      <Variante titulo="En inglés y con máximo">
        <Ingles />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
