import { SelectorApariencia } from "@/components/nav/selector-apariencia";
import { SelectorDiseno } from "@/components/nav/selector-diseno";
import { ThemeToggle } from "@/components/nav/theme-toggle";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { PanelDeMuestra } from "./demos";

const CODIGO = `import { PanelApariencia } from "khipu-design-system/nav/panel-apariencia";
import { SelectorApariencia } from "khipu-design-system/nav/selector-apariencia";
import { SelectorDiseno } from "khipu-design-system/nav/selector-diseno";
import { ThemeToggle } from "khipu-design-system/nav/theme-toggle";

<ThemeToggle />
<SelectorDiseno />
<SelectorApariencia />
<PanelApariencia open={abierto} onOpenChange={setAbierto} />`;

export default function AparienciaPage() {
  return (
    <PaginaComponente slug="apariencia" modulo={["nav/theme-toggle", "nav/selector-apariencia", "nav/selector-diseno", "nav/panel-apariencia"]} seccion="Apariencia" codigo={CODIGO}>
      <Variante titulo="Claro, oscuro o el del sistema">
        <ThemeToggle />
        <ThemeToggle conTexto className="max-w-xs" />
      </Variante>
      <Variante titulo="Diseño, paleta, tono y tipografía">
        <p className="w-full text-control text-muted-foreground">Cambian la apariencia de este sitio y se recuerdan.</p>
        <div className="grid w-full max-w-xs gap-1.5">
          <SelectorDiseno />
          <SelectorApariencia />
        </div>
      </Variante>
      <Variante titulo="En un panel">
        <PanelDeMuestra />
      </Variante>
    </PaginaComponente>
  );
}
