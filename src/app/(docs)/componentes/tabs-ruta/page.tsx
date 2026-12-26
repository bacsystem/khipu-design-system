import { TabsRuta } from "@/components/navegacion/tabs-ruta";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

// Las pestañas son rutas reales de este sitio: la de esta página queda marcada y la otra lleva a la suya.
const PESTANAS = [
  { href: "/componentes/tabs-ruta", etiqueta: "Tabs de ruta", exacto: true },
  { href: "/componentes/tabs", etiqueta: "Tabs", contador: 3 },
];

const CODIGO = `import { TabsRuta } from "khipu-design-system/navegacion/tabs-ruta";

{/* Con cacheComponents (Next 16), dentro de <Suspense>. */}
<TabsRuta
  etiqueta="Secciones del proyecto"
  items={[
    { href: rutas.proyecto, etiqueta: "Resumen", exacto: true },
    { href: rutas.tareas, etiqueta: "Tareas", contador: 3 },
  ]}
/>`;

export default function TabsRutaPage() {
  return (
    <PaginaComponente slug="tabs-ruta" modulo="navegacion/tabs-ruta" seccion="8b. Notificaciones y pestañas de ruta (`nav/centro-notificaciones.tsx`, `navegacion/tabs-ruta.tsx`)" codigo={CODIGO}>
      <Variante titulo="Línea">
        <div className="w-full">
          <TabsRuta etiqueta="Pestañas de esta sección (línea)" items={PESTANAS} />
        </div>
      </Variante>
      <Variante titulo="Segmentado">
        <div className="w-full">
          <TabsRuta etiqueta="Pestañas de esta sección (segmentado)" items={PESTANAS} estilo="segmentado" />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
