import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { SidebarCompleto, GruposPlegables } from "./demos";

const CODIGO = `import { ChartBarIcon, FolderIcon } from "@phosphor-icons/react";
import { LogoMarca } from "khipu-design-system/nav/logo";
import { ChipSidebar, SidebarContent } from "khipu-design-system/nav/sidebar";

{/* Con cacheComponents (Next 16), dentro de <Suspense>. */}
<SidebarContent
  marca={<LogoMarca nombre="acme" sufijo=".app" />}
  chip={<ChipSidebar>v1.0</ChipSidebar>}
  grupos={[{ titulo: "Trabajo", items: [{ href: rutas.proyectos, label: "Proyectos", icon: FolderIcon }, { label: "Informes", icon: ChartBarIcon }] }]}
/>`;

export default function SidebarPage() {
  return (
    <PaginaComponente slug="sidebar" modulo={["nav/sidebar", "nav/sidebar-nav", "nav/logo"]} seccion="6. Sidebar (`SidebarContent` en `nav/sidebar.tsx`)" codigo={CODIGO}>
      <Variante titulo="Completo">
        <SidebarCompleto />
      </Variante>
      <Variante titulo="Grupos plegables">
        <GruposPlegables />
      </Variante>
    </PaginaComponente>
  );
}
