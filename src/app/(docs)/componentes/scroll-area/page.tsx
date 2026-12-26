import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/scroll-area/demo";

const CODIGO = `import { ScrollArea } from "khipu-design-system/ui/scroll-area";

<ScrollArea alto="160px">
  {tareas.map((t) => (
    <p key={t.id}>{t.titulo}</p>
  ))}
</ScrollArea>`;

export default function ScrollAreaPage() {
  return (
    <PaginaComponente slug="scroll-area" modulo="ui/scroll-area" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
