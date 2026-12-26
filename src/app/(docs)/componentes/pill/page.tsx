import { CheckCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { Chip, ChipCodigo, ChipPronto, PillEstado } from "@/components/patrones/pill-estado";
import { Badge } from "@/components/ui/badge";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Indicadores } from "./demos";

const CODIGO = `import { PillEstado } from "khipu-design-system/patrones/pill-estado";
import { Badge } from "khipu-design-system/ui/badge";
import { Button } from "khipu-design-system/ui/button";
import { IndicadorBadge } from "khipu-design-system/ui/indicador-badge";

<PillEstado tono="ok">Activo</PillEstado>
<Badge variant="secondary">Nuevo</Badge>
<IndicadorBadge cuenta={3} etiqueta={(n) => \`\${n} sin leer\`}>
  <Button size="icon" aria-label="Notificaciones">…</Button>
</IndicadorBadge>
{/* Un punto dentro de la caja del hijo, para contenedores que recortan. */}
<IndicadorBadge punto="metido" etiqueta={() => "con mensajes sin leer"}>
  <Button size="icon" aria-label="Mensajes">…</Button>
</IndicadorBadge>`;

export default function PillPage() {
  return (
    <PaginaComponente slug="pill" modulo={["patrones/pill-estado", "ui/badge", "ui/indicador-badge"]} seccion="13. Pills, badges y estados" codigo={CODIGO}>
      <Variante titulo="PillEstado">
        <PillEstado tono="ok">Activo</PillEstado>
        <PillEstado tono="aviso">Por vencer</PillEstado>
        <PillEstado tono="error">Caído</PillEstado>
        <PillEstado tono="info">En revisión</PillEstado>
        <PillEstado tono="neutro">Borrador</PillEstado>
        <PillEstado tono="ok" icon={CheckCircleIcon}>Operativo</PillEstado>
      </Variante>
      <Variante titulo="Chips">
        {(["neutro", "ok", "aviso", "error", "info", "acento"] as const).map((tono) => (
          <Chip key={tono} tono={tono}>{tono}</Chip>
        ))}
        <Chip tono="acento" solido>sólido</Chip>
        <ChipCodigo>PRJ-12</ChipCodigo>
        <ChipCodigo inactivo>PRJ-07</ChipCodigo>
        <ChipPronto />
      </Variante>
      <Variante titulo="Badge">
        <Badge>Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="outline">Outline</Badge>
      </Variante>
      <Variante titulo="IndicadorBadge">
        <Indicadores />
      </Variante>
    </PaginaComponente>
  );
}
