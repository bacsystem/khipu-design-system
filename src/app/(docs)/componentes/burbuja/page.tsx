import { Burbuja } from "@/components/patrones/burbuja";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Charla, Chips } from "./demos";

const CODIGO = `import { CheckCircleIcon } from "@phosphor-icons/react";
import { Burbuja, BurbujaCharla } from "khipu-design-system/patrones/burbuja";
import { ChipFlotante } from "khipu-design-system/patrones/chip-flotante";

<Burbuja cola="inicio">¡Hola!</Burbuja>
<BurbujaCharla frases={["¡Hola!", "¿Empezamos?"]} />
<ChipFlotante icon={CheckCircleIcon}>Tarea completada</ChipFlotante>`;

export default function BurbujaPage() {
  return (
    <PaginaComponente slug="burbuja" modulo={["patrones/burbuja", "patrones/chip-flotante"]} seccion="Escena ilustrada (`patrones/burbuja`, `patrones/chip-flotante`)" codigo={CODIGO}>
      <Variante titulo="Diálogo y pensamiento">
        <div className="flex flex-wrap items-end gap-6 pb-6">
          <Burbuja cola="inicio">Diálogo, cola al inicio</Burbuja>
          <Burbuja cola="fin">Diálogo, cola al final</Burbuja>
          <Burbuja pensando>Pensamiento</Burbuja>
        </div>
      </Variante>
      <Variante titulo="Burbuja que charla">
        <Charla />
      </Variante>
      <Variante titulo="Chips flotantes">
        <Chips />
      </Variante>
    </PaginaComponente>
  );
}
