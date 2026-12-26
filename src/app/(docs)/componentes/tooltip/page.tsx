import { ArrowClockwiseIcon } from "@phosphor-icons/react/dist/ssr";
import { Tooltip } from "@/components/feedback/tooltip";
import { Button } from "@/components/ui/button";
import { ACCION_SECUNDARIA } from "@/lib/estilos";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const NOMBRES = { top: "Arriba", bottom: "Abajo", left: "Izquierda", right: "Derecha" };

const CODIGO = `import { Tooltip } from "khipu-design-system/feedback/tooltip";

<Tooltip texto="Actualizar la lista" lado="bottom">
  <button type="button" aria-label="Actualizar la lista">…</button>
</Tooltip>`;

export default function TooltipPage() {
  return (
    <PaginaComponente slug="tooltip" modulo="feedback/tooltip" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Lados">
        {(["top", "bottom", "left", "right"] as const).map((lado) => (
          <Tooltip key={lado} texto="Copiar enlace" lado={lado}>
            <button type="button" className={ACCION_SECUNDARIA}>
              {NOMBRES[lado]}
            </button>
          </Tooltip>
        ))}
      </Variante>
      <Variante titulo="En un botón de solo icono">
        <Tooltip texto="Actualizar la lista">
          <Button variant="outline" size="icon" aria-label="Actualizar la lista">
            <ArrowClockwiseIcon />
          </Button>
        </Tooltip>
      </Variante>
    </PaginaComponente>
  );
}
