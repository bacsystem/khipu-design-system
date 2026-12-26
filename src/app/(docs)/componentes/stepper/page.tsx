import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Decimales, Estados, Limites } from "@/app/(docs)/componentes/stepper/demos";

const CODIGO = `import { Campo } from "khipu-design-system/formularios/campo";
import { StepperNumerico } from "khipu-design-system/formularios/stepper-numerico";

<Campo id="personas" etiqueta="Personas">
  <StepperNumerico id="personas" valor={personas} onCambio={setPersonas} min={1} max={12} decimales={0} />
</Campo>`;

export default function StepperPage() {
  return (
    <PaginaComponente slug="stepper" modulo="formularios/stepper-numerico" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Con límites">
        <Limites />
      </Variante>
      <Variante titulo="Con decimales">
        <Decimales />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
