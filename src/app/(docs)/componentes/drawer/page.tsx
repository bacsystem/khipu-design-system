import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/drawer/demo";

const CODIGO = `import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "khipu-design-system/ui/drawer";

<Drawer>
  <DrawerTrigger render={<button type="button" />}>Filtros</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Filtros</DrawerTitle>
    </DrawerHeader>
  </DrawerContent>
</Drawer>`;

export default function DrawerPage() {
  return (
    <PaginaComponente slug="drawer" modulo="ui/drawer" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
