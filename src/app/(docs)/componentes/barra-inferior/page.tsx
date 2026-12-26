import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { BarraDeMuestra, CajonDeMuestra } from "./demos";

const CODIGO = `import { BarraInferior } from "khipu-design-system/nav/barra-inferior";
import { MobileNav } from "khipu-design-system/nav/mobile-nav";

<BarraInferior
  items={[{ href: rutas.inicio, label: "Inicio", icon: HouseIcon, exacto: true }, { label: "Informes", icon: ChartBarIcon }]}
  mas={{ etiqueta: "Más", contenido: <SidebarApp /> }}
  accion={{ href: rutas.nuevo, etiqueta: "Nuevo proyecto", icono: PlusIcon }}
/>`;

export default function BarraInferiorPage() {
  return (
    <PaginaComponente slug="barra-inferior" modulo={["nav/barra-inferior", "nav/mobile-nav"]} seccion="5. Layout (shell privado)" codigo={CODIGO}>
      <Variante titulo="Barra inferior">
        <p className="w-full text-control text-muted-foreground">Solo se ve por debajo de 768 px: en una pantalla ancha, reduce la ventana.</p>
        <BarraDeMuestra />
      </Variante>
      <Variante titulo="MobileNav: el menú en un cajón">
        <CajonDeMuestra />
      </Variante>
    </PaginaComponente>
  );
}
