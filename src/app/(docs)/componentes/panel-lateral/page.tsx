import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { DetalleEnPanel } from "./demos";

const CODIGO = `import { FolderIcon } from "@phosphor-icons/react";
import { PanelLateral } from "khipu-design-system/navegacion/panel-lateral";

<PanelLateral open={abierto} onOpenChange={setAbierto} icon={FolderIcon} titulo="Proyecto Alfa" pie={<button type="button">Cerrar</button>}>
  …detalle del registro…
</PanelLateral>`;

export default function PanelLateralPage() {
  return (
    <PaginaComponente slug="panel-lateral" modulo="navegacion/panel-lateral" seccion="15. Diálogos (`ui/dialog.tsx`, base-ui)" codigo={CODIGO}>
      <Variante titulo="Detalle de un registro">
        <DetalleEnPanel />
      </Variante>
    </PaginaComponente>
  );
}
