import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/boton-dividido/demo";

const CODIGO = `import { BotonDividido } from "khipu-design-system/ui/boton-dividido";
import { MenuItem } from "khipu-design-system/ui/menu";

<BotonDividido menu={<MenuItem onClick={guardarBorrador}>Guardar borrador</MenuItem>} onClick={publicar}>
  Publicar
</BotonDividido>`;

export default function BotonDivididoPage() {
  return (
    <PaginaComponente slug="boton-dividido" modulo="ui/boton-dividido" codigo={CODIGO} seccion="Grupo de acciones y botón dividido (`ui/grupo-acciones`, `ui/boton-dividido`)">
      <Demo />
    </PaginaComponente>
  );
}
