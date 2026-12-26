import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/boton-cerrar/demo";

const CODIGO = `import { BotonCerrar } from "khipu-design-system/ui/boton-cerrar";

<BotonCerrar etiqueta="Cerrar panel" onClick={cerrar} />
<BotonCerrar tamano="sm" etiqueta="Quitar aviso" onClick={quitar} />`;

export default function BotonCerrarPage() {
  return (
    <PaginaComponente slug="boton-cerrar" modulo="ui/boton-cerrar" codigo={CODIGO} seccion="Botón de cerrar (`ui/boton-cerrar`) y alerta descartable">
      <Demo />
    </PaginaComponente>
  );
}
