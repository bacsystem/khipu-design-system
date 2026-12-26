import { Colapsable } from "@/components/navegacion/colapsable";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ColapsableControlado } from "./demos";

const CODIGO = `import { Colapsable } from "khipu-design-system/navegacion/colapsable";

<Colapsable titulo="Más filtros">
  …campos opcionales…
</Colapsable>`;

export default function ColapsablePage() {
  return (
    <PaginaComponente slug="colapsable" modulo="navegacion/colapsable" seccion="Colapsable (`navegacion/colapsable`)" codigo={CODIGO}>
      <Variante titulo="Cerrado y abierto">
        <div className="grid w-full justify-items-start gap-1">
          <Colapsable titulo="Más filtros" className="w-full">
            <p className="text-control text-muted-foreground">Los filtros que se usan poco.</p>
          </Colapsable>
          <Colapsable titulo="Datos adicionales" defaultAbierto className="w-full">
            <p className="text-control text-muted-foreground">Arranca abierto con defaultAbierto.</p>
          </Colapsable>
        </div>
      </Variante>
      <Variante titulo="Controlado">
        <ColapsableControlado />
      </Variante>
    </PaginaComponente>
  );
}
