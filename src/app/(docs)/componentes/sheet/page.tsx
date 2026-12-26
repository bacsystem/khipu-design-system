import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/sheet/demo";

const CODIGO = `import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "khipu-design-system/ui/sheet";

<Sheet>
  <SheetTrigger render={<button type="button" />}>Detalle</SheetTrigger>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Detalle del cliente</SheetTitle>
    </SheetHeader>
  </SheetContent>
</Sheet>`;

export default function SheetPage() {
  return (
    <PaginaComponente slug="sheet" modulo="ui/sheet" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
