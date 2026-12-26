import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/numero-animado/demo";

const CODIGO = `import { NumeroAnimado } from "khipu-design-system/patrones/numero-animado";

<NumeroAnimado valor={12480} />
<NumeroAnimado valor={82.5} decimales={1} sufijo="%" />`;

export default function NumeroAnimadoPage() {
  return (
    <PaginaComponente slug="numero-animado" modulo="patrones/numero-animado" codigo={CODIGO} seccion="Movimiento">
      <Demo />
    </PaginaComponente>
  );
}
