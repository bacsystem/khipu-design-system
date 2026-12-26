import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Fecha, Limites, Tramo } from "@/app/(docs)/componentes/calendario/demos";

const CODIGO = `import { Calendario } from "khipu-design-system/formularios/calendario";

<Calendario modo="rango" meses={2} valor={rango} onElegir={setRango} />`;

export default function CalendarioPage() {
  return (
    <PaginaComponente slug="calendario" modulo="formularios/calendario" seccion={"Fechas"} codigo={CODIGO}>
      <Variante titulo="Una fecha">
        <Fecha />
      </Variante>
      <Variante titulo="Un tramo en dos meses">
        <Tramo />
      </Variante>
      <Variante titulo="Con límites, en inglés">
        <Limites />
      </Variante>
    </PaginaComponente>
  );
}
