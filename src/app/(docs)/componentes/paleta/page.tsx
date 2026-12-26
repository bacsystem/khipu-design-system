import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { PaletaDeMuestra } from "./demos";

const CODIGO = `import { Paleta } from "khipu-design-system/navegacion/paleta";

{/* Una vez en el layout: se abre con ⌘K / Ctrl+K o con open. */}
<Paleta
  open={abierta}
  onOpenChange={setAbierta}
  comandos={[{ id: "nueva", label: "Nueva tarea", grupo: "Acciones", onSelect: crearTarea }]}
/>`;

export default function PaletaPage() {
  return (
    <PaginaComponente slug="paleta" modulo="navegacion/paleta" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Comandos por grupo">
        <PaletaDeMuestra />
      </Variante>
    </PaginaComponente>
  );
}
