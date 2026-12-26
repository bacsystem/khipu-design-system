import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/menu/demo";

const CODIGO = `import { Menu, MenuContent, MenuItem, MenuTrigger } from "khipu-design-system/ui/menu";

<Menu>
  <MenuTrigger render={<button type="button" />}>Opciones</MenuTrigger>
  <MenuContent side="bottom">
    <MenuItem onClick={renombrar}>Renombrar</MenuItem>
    <MenuItem variant="destructive" onClick={eliminar}>Eliminar</MenuItem>
  </MenuContent>
</Menu>`;

export default function MenuPage() {
  return (
    <PaginaComponente slug="menu" modulo="ui/menu" codigo={CODIGO} seccion="Submenús (`ui/menu`, `navegacion/menu-acciones`)">
      <Demo />
    </PaginaComponente>
  );
}
