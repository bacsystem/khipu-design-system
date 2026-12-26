import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/button/demo";

const CODIGO = `import { Button } from "khipu-design-system/ui/button";

<Button>Guardar</Button>
<Button variant="outline">Cancelar</Button>
<Button variant="ghost" size="icon" aria-label="Editar">
  <PencilSimpleIcon />
</Button>`;

export default function ButtonPage() {
  return (
    <PaginaComponente slug="button" modulo="ui/button" codigo={CODIGO} seccion="9. Botones">
      <Demo />
    </PaginaComponente>
  );
}
