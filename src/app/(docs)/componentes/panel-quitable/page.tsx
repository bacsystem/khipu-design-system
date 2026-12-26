import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Recordatorio } from "./demos";

const CODIGO = `import { PanelQuitable } from "khipu-design-system/patrones/panel-quitable";

<PanelQuitable titulo="Recordatorio" etiquetaQuitar="Quitar recordatorio" onQuitar={quitar}>
  …campos del recordatorio…
</PanelQuitable>`;

export default function PanelQuitablePage() {
  return (
    <PaginaComponente slug="panel-quitable" modulo="patrones/panel-quitable" codigo={CODIGO}>
      <Variante titulo="Agregar y quitar">
        <Recordatorio />
      </Variante>
    </PaginaComponente>
  );
}
