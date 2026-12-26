import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Rango, Simple } from "@/app/(docs)/componentes/deslizador/demos";

const CODIGO = `import { Deslizador } from "khipu-design-system/formularios/deslizador";

<Deslizador etiqueta="Volumen" valor={volumen} onCambio={(v) => setVolumen(v as number)} formato={(v) => \`\${v}%\`} />`;

export default function DeslizadorPage() {
  return (
    <PaginaComponente slug="deslizador" modulo="formularios/deslizador" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Un valor">
        <Simple />
      </Variante>
      <Variante titulo="Un rango">
        <Rango />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
