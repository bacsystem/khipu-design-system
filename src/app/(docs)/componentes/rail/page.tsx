import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { RailDeMuestra } from "./demos";

const CODIGO = `import { Shell } from "khipu-design-system/nav/shell";
import { TopBar } from "khipu-design-system/nav/top-bar";

{/* El Shell lo activa; SidebarContent ya trae el botón en su cabecera. */}
{/* Con cacheComponents (Next 16), dentro de <Suspense>. */}
<Shell rail="auto" sidebar={menu} topBar={<TopBar migas={migas} />}>
  {children}
</Shell>`;

export default function RailPage() {
  return (
    <PaginaComponente slug="rail" modulo={["nav/shell", "nav/rail"]} seccion="5. Layout (shell privado)" codigo={CODIGO}>
      <Variante titulo="Plegar y expandir">
        <p className="w-full text-control text-muted-foreground">Desde 768 px: el botón de la cabecera alterna entre 64 y 248 px y la elección se recuerda, también en la aplicación de ejemplo. Más angosto no hay rail.</p>
        <RailDeMuestra />
      </Variante>
    </PaginaComponente>
  );
}
