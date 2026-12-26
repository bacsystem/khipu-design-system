import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/boton-async/demo";

const CODIGO = `import { BotonAsync } from "khipu-design-system/patrones/boton-async";
import { BOTON_PRIMARIO } from "khipu-design-system/lib/estilos";

<BotonAsync pendiente={guardando} textoPendiente="Guardando…" className={BOTON_PRIMARIO} onClick={guardar}>
  Guardar
</BotonAsync>`;

export default function BotonAsyncPage() {
  return (
    <PaginaComponente slug="boton-async" modulo="patrones/boton-async" codigo={CODIGO} seccion="`BotonAsync` (`patrones/boton-async.tsx`)">
      <Demo />
    </PaginaComponente>
  );
}
