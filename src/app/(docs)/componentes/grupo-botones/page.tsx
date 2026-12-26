import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/grupo-botones/demo";

const CODIGO = `import { GrupoBotones } from "khipu-design-system/ui/grupo-botones";

<GrupoBotones
  etiqueta="Vista de la lista"
  valor={vista}
  onCambio={setVista}
  opciones={[
    { valor: "lista", etiqueta: "Lista" },
    { valor: "tarjetas", etiqueta: "Tarjetas" },
  ]}
/>`;

export default function GrupoBotonesPage() {
  return (
    <PaginaComponente slug="grupo-botones" modulo="ui/grupo-botones" codigo={CODIGO} seccion="`GrupoBotones` (`ui/grupo-botones`)">
      <Demo />
    </PaginaComponente>
  );
}
