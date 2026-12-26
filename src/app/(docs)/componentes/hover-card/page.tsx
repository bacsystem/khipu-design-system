import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/hover-card/demo";

const CODIGO = `import { HoverCard, HoverCardContent, HoverCardTrigger } from "khipu-design-system/ui/hover-card";

<HoverCard>
  <HoverCardTrigger>
    <a href="#acme">Acme</a>
  </HoverCardTrigger>
  <HoverCardContent>18 pedidos este año.</HoverCardContent>
</HoverCard>`;

export default function HoverCardPage() {
  return (
    <PaginaComponente slug="hover-card" modulo="ui/hover-card" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
