import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { PestanasDeLinea, PestanasSegmentadas, PestanasTiraSola, PestanasVerticales } from "./demos";

const CODIGO = `import { useState } from "react";
import { Tabs } from "khipu-design-system/navegacion/tabs";

<Tabs
  items={[{ id: "resumen", etiqueta: "Resumen" }, { id: "tareas", etiqueta: "Tareas", contador: 3 }]}
  defaultValor="resumen"
  paneles={{ resumen: <p>Todo en orden.</p>, tareas: <p>Tres pendientes.</p> }}
/>

{/* Tira sola: el panel vive fuera del componente. */}
function Bandeja() {
  const [bandeja, setBandeja] = useState("borradores");
  return (
    <>
      <Tabs valor={bandeja} onCambio={setBandeja} controla="bandeja" items={[{ id: "borradores", etiqueta: "Borradores" }, { id: "enviados", etiqueta: "Enviados" }]} />
      <div role="tabpanel" id="bandeja" aria-label="Contenido de la bandeja">
        {bandeja === "borradores" ? <p>Sin enviar.</p> : <p>Ya enviados.</p>}
      </div>
    </>
  );
}`;

export default function TabsPage() {
  return (
    <PaginaComponente slug="tabs" modulo="navegacion/tabs" seccion="Pestañas (`navegacion/tabs`)" codigo={CODIGO}>
      <Variante titulo="Línea">
        <PestanasDeLinea />
      </Variante>
      <Variante titulo="Segmentado, con contadores">
        <PestanasSegmentadas />
      </Variante>
      <Variante titulo="Tira sola con su panel">
        <PestanasTiraSola />
      </Variante>
      <Variante titulo="Vertical">
        <PestanasVerticales />
      </Variante>
    </PaginaComponente>
  );
}
