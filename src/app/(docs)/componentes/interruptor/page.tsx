import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Basico, Estados } from "@/app/(docs)/componentes/interruptor/demos";

const CODIGO = `import { Interruptor } from "khipu-design-system/formularios/casilla";

<Interruptor id="avisos" etiqueta="Notificar por correo" checked={avisos} onCheckedChange={setAvisos} />`;

export default function InterruptorPage() {
  return (
    <PaginaComponente slug="interruptor" modulo="formularios/casilla" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Encendido y apagado">
        <Basico />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
