import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/avatar/demo";

const CODIGO = `import { Avatar, AvatarGroup } from "khipu-design-system/ui/avatar";

<Avatar nombre="Ana Torres" estado="en-linea" />
<AvatarGroup nombres={["Ana Torres", "Miguel Valencia", "Rosa Quispe"]} max={2} />`;

export default function AvatarPage() {
  return (
    <PaginaComponente slug="avatar" modulo="ui/avatar" codigo={CODIGO} seccion="Indicador superpuesto y estado del avatar (`ui/indicador-badge`, `ui/avatar`)">
      <Demo />
    </PaginaComponente>
  );
}
