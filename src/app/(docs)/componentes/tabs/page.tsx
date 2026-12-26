import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { PestanasDeLinea, PestanasSegmentadas, PestanasVerticales } from "./demos";

const CODIGO = `import { Tabs } from "khipu-design-system/navegacion/tabs";

<Tabs
  items={[{ id: "resumen", etiqueta: "Resumen" }, { id: "tareas", etiqueta: "Tareas", contador: 3 }]}
  defaultValor="resumen"
  paneles={{ resumen: <p>Todo en orden.</p>, tareas: <p>Tres pendientes.</p> }}
/>`;

export default function TabsPage() {
  return (
    <PaginaComponente slug="tabs" modulo="navegacion/tabs" seccion="Pestañas (`navegacion/tabs`)" codigo={CODIGO}>
      <Variante titulo="Línea">
        <PestanasDeLinea />
      </Variante>
      <Variante titulo="Segmentado, con contadores">
        <PestanasSegmentadas />
      </Variante>
      <Variante titulo="Vertical">
        <PestanasVerticales />
      </Variante>
    </PaginaComponente>
  );
}
