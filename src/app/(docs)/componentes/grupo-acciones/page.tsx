import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/grupo-acciones/demo";

const CODIGO = `import { Button } from "khipu-design-system/ui/button";
import { GrupoAcciones } from "khipu-design-system/ui/grupo-acciones";

<GrupoAcciones etiqueta="Navegar por meses">
  <Button variant="outline">Anterior</Button>
  <Button variant="outline">Hoy</Button>
  <Button variant="outline">Siguiente</Button>
</GrupoAcciones>`;

export default function GrupoAccionesPage() {
  return (
    <PaginaComponente slug="grupo-acciones" modulo="ui/grupo-acciones" codigo={CODIGO} seccion="Grupo de acciones y botón dividido (`ui/grupo-acciones`, `ui/boton-dividido`)">
      <Demo />
    </PaginaComponente>
  );
}
