import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { RailDeMuestra } from "./demos";

const CODIGO = `import { BotonRail, useRail } from "khipu-design-system/nav/rail";

// El Shell lo activa; SidebarContent ya trae el botón en su cabecera.
<Shell rail="auto" sidebar={<SidebarApp />} topBar={<TopBar migas={migas} />}>
  {children}
</Shell>`;

export default function RailPage() {
  return (
    <PaginaComponente slug="rail" modulo="nav/rail" seccion="5. Layout (shell privado)" codigo={CODIGO}>
      <Variante titulo="Plegar y expandir">
        <p className="w-full text-control text-muted-foreground">Desde 768 px: el botón de la cabecera alterna entre 64 y 248 px y la elección se recuerda. Más angosto no hay rail.</p>
        <RailDeMuestra />
      </Variante>
    </PaginaComponente>
  );
}
