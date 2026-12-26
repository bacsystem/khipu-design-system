import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { EquipoActivo, EquipoConEspera } from "./demos";

const CODIGO = `import { SelectorContexto } from "khipu-design-system/nav/selector-contexto";

<SelectorContexto
  etiqueta="Cambiar de equipo"
  items={[{ id: "estudio", nombre: "Acme Studio", detalle: "Plan equipo" }]}
  activoId={equipo}
  onCambio={cambiarDeEquipo}
/>`;

export default function SelectorContextoPage() {
  return (
    <PaginaComponente slug="selector-contexto" modulo="nav/selector-contexto" seccion="6. Sidebar (`SidebarContent` en `nav/sidebar.tsx`)" codigo={CODIGO}>
      <Variante titulo="Cambio inmediato">
        <EquipoActivo />
      </Variante>
      <Variante titulo="Cambio que tarda">
        <EquipoConEspera />
      </Variante>
    </PaginaComponente>
  );
}
