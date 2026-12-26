import { Spinner } from "@/components/feedback/spinner";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { Spinner } from "khipu-design-system/feedback/spinner";

<Spinner tamano="sm" etiqueta="Cargando tareas" />`;

export default function SpinnerPage() {
  return (
    <PaginaComponente slug="spinner" modulo="feedback/spinner" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Tamaños">
        <Spinner tamano="xs" />
        <Spinner tamano="sm" />
        <Spinner tamano="default" />
        <Spinner tamano="lg" />
      </Variante>
      <Variante titulo="Color y nombre accesible">
        <Spinner tamano="lg" className="text-primary" etiqueta="Cargando tareas" />
      </Variante>
    </PaginaComponente>
  );
}
