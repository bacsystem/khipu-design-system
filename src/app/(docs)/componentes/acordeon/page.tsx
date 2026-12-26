import { Acordeon } from "@/components/navegacion/acordeon";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const PREGUNTAS = [
  { id: "cambio", titulo: "¿Puedo cambiar de plan?", detalle: "en cualquier momento", contenido: "Sí. El cambio se aplica al instante." },
  { id: "datos", titulo: "¿Qué pasa con mis datos si cancelo?", contenido: "Se conservan 30 días y después se borran." },
  { id: "equipo", titulo: "¿Cuántas personas puedo invitar?", contenido: "Las que permita tu plan." },
];

const CODIGO = `import { Acordeon } from "khipu-design-system/navegacion/acordeon";

<Acordeon
  defaultAbiertos={["cambio"]}
  items={[{ id: "cambio", titulo: "¿Puedo cambiar de plan?", contenido: "Sí, en cualquier momento." }]}
/>`;

export default function AcordeonPage() {
  return (
    <PaginaComponente slug="acordeon" modulo="navegacion/acordeon" seccion="Colapsable (`navegacion/colapsable`)" codigo={CODIGO}>
      <Variante titulo="Uno abierto a la vez">
        <div className="w-full">
          <Acordeon defaultAbiertos={["cambio"]} items={PREGUNTAS} />
        </div>
      </Variante>
      <Variante titulo="Varios abiertos">
        <div className="w-full">
          <Acordeon multiple defaultAbiertos={["cambio", "datos"]} items={PREGUNTAS} />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
