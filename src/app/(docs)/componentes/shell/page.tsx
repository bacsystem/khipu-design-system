import { AppWindowIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { TarjetaEnlace } from "@/components/patrones/tarjeta-enlace";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { Pagina, Shell } from "khipu-design-system/nav/shell";
import { TopBar } from "khipu-design-system/nav/top-bar";

{/* Con cacheComponents (Next 16), dentro de <Suspense>. */}
<Shell rail="auto" sidebar={menu} topBar={<TopBar migas={migas} />} barraInferior={barra}>
  <Pagina>{children}</Pagina>
</Shell>`;

export default function ShellPage() {
  return (
    <PaginaComponente slug="shell" modulo="nav/shell" seccion="5. Layout (shell privado)" codigo={CODIGO}>
      <Variante titulo="En marcha">
        {/* Un Shell ocupa la pantalla entera: este sitio ya está dentro de uno, y hay otro en el ejemplo. */}
        <div className="grid w-full gap-3 rounded-xl bg-background p-3 sm:grid-cols-2">
          <TarjetaEnlace titulo="Aplicación de ejemplo" descripcion="Una aplicación completa: rail, barra superior y, en el móvil, barra inferior." icono={<AppWindowIcon />} render={<Link href="/ejemplos/facturacion" />} />
        </div>
      </Variante>
      <Variante titulo="Piezas">
        <ul className="grid list-disc gap-1 pl-5 text-control text-muted-foreground">
          <li>sidebar: el contenido del menú lateral, visible desde 768 px.</li>
          <li>topBar: la barra superior pegajosa.</li>
          <li>rail=&quot;auto&quot;: el menú se pliega a 64 px entre 768 y 1279 px y se puede expandir.</li>
          <li>barraInferior: la navegación del móvil.</li>
          <li>Pagina: el contenedor de cada página, con su ancho máximo y la separación entre bloques.</li>
        </ul>
      </Variante>
    </PaginaComponente>
  );
}
