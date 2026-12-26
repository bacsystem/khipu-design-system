import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/timeline/demo";

const CODIGO = `import { Timeline } from "khipu-design-system/datos/timeline";

<Timeline
  eventos={[
    { id: "b", titulo: "Pedido enviado", fecha: "15 Set, 10:32", tono: "ok", actual: true },
    { id: "a", titulo: "Pedido creado", fecha: "14 Set, 18:05" },
  ]}
/>`;

export default function TimelinePage() {
  return (
    <PaginaComponente slug="timeline" modulo="datos/timeline" codigo={CODIGO}>
      <Demo />
    </PaginaComponente>
  );
}
