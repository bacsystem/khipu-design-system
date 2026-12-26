import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/popover/demo";

const CODIGO = `import { Popover, PopoverContent, PopoverHeader, PopoverTrigger } from "khipu-design-system/ui/popover";

<Popover>
  <PopoverTrigger render={<button type="button" />}>Filtros</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader titulo="Filtros" />
  </PopoverContent>
</Popover>`;

export default function PopoverPage() {
  return (
    <PaginaComponente slug="popover" modulo="ui/popover" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
