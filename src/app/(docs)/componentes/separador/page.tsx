import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/separador/demo";

const CODIGO = `import { Separator } from "khipu-design-system/ui/separator";

<Separator />
<Separator orientacion="vertical" className="h-4" />`;

export default function SeparadorPage() {
  return (
    <PaginaComponente slug="separador" modulo="ui/separator" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
