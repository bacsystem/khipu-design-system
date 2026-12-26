import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/kbd/demo";

const CODIGO = `import { Kbd } from "khipu-design-system/ui/kbd";

<Kbd>⌘K</Kbd>`;

export default function KbdPage() {
  return (
    <PaginaComponente slug="kbd" modulo="ui/kbd" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
