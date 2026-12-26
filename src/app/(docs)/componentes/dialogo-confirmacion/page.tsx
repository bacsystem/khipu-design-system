import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConfirmarEliminacion, ConfirmarPublicacion, ConfirmarConError } from "./demos";

const CODIGO = `import { DialogoConfirmacion } from "khipu-design-system/navegacion/dialogo-confirmacion";

<DialogoConfirmacion open={abierto} onOpenChange={setAbierto} titulo="Eliminar proyecto" textoConfirmar="Sí, eliminar" onConfirmar={eliminar}>
  Se borrarán sus tareas y archivos.
</DialogoConfirmacion>`;

export default function DialogoConfirmacionPage() {
  return (
    <PaginaComponente slug="dialogo-confirmacion" modulo="navegacion/dialogo-confirmacion" seccion="15. Diálogos (`ui/dialog.tsx`, base-ui)" codigo={CODIGO}>
      <Variante titulo="Destructiva">
        <ConfirmarEliminacion />
      </Variante>
      <Variante titulo="No destructiva">
        <ConfirmarPublicacion />
      </Variante>
      <Variante titulo="Con error">
        <ConfirmarConError />
      </Variante>
    </PaginaComponente>
  );
}
