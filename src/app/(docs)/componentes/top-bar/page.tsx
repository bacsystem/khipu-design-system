import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { BarraSuperior, BarraSinBuscador } from "./demos";

const CODIGO = `import { TopBar } from "khipu-design-system/nav/top-bar";

{/* Con cacheComponents (Next 16), dentro de <Suspense>. */}
<TopBar
  migas={[{ prefijo: rutas.proyectos, seccion: "Trabajo", pagina: "Proyectos" }]}
  pills={[{ texto: "Modo de prueba", tono: "aviso" }]}
  buscador={{ placeholder: "Buscar…", atajo: "⌘K", onClick: abrirBuscador }}
  acciones={<button type="button">Nuevo</button>}
/>`;

export default function TopBarPage() {
  return (
    <PaginaComponente slug="top-bar" modulo="nav/top-bar" seccion="8. Top bar (`nav/top-bar.tsx`)" codigo={CODIGO}>
      <Variante titulo="Con miga, pill, buscador y acciones">
        <BarraSuperior />
      </Variante>
      <Variante titulo="Buscador pendiente">
        <BarraSinBuscador />
      </Variante>
    </PaginaComponente>
  );
}
