import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/toolbar/demo";

const CODIGO = `import { TextBIcon } from "@phosphor-icons/react";
import { Toolbar, ToolbarButton, ToolbarSeparator } from "khipu-design-system/ui/toolbar";

<Toolbar aria-label="Formato de texto">
  <ToolbarButton aria-label="Negrita" aria-pressed={negrita} onClick={alternar}>
    <TextBIcon />
  </ToolbarButton>
  <ToolbarSeparator />
  <ToolbarButton className="w-auto px-2">Enlace</ToolbarButton>
</Toolbar>`;

export default function ToolbarPage() {
  return (
    <PaginaComponente slug="toolbar" modulo="ui/toolbar" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
