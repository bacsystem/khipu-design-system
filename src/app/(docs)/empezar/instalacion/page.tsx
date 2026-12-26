import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { SIN_CORTE, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { Button } from "khipu-design-system/ui/button";

<Button>Guardar</Button>`;

const CLI = `npx github:bacsystem/khipu-design-system list
npx github:bacsystem/khipu-design-system add panel-lateral`;

const CSS = `@import "tailwindcss";
@import "khipu-design-system/styles.css";`;

const DEPENDENCIAS = `npm install @base-ui/react @phosphor-icons/react class-variance-authority cn next-themes motion uqr@0.1.3
npm install --save-dev tw-animate-css`;

const TEXTO = "w-full text-control text-muted-foreground";

export default function InstalacionPage() {
  const { version } = JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), "package.json"), "utf8")) as { version: string };
  return (
    <PaginaGuia slug="instalacion">
      <p className="px-1 text-control text-muted-foreground">
        Requisitos: Next.js 15.5 o posterior (o 16), React 19 y Tailwind v4. Hay tres formas de usarlo.
      </p>
      <Variante titulo="1. Con el CLI, un componente a la vez">
        <p className={TEXTO}>Copia el componente y todo lo que importa a tu proyecto, y te dice qué paquetes instalar. No sobrescribe lo que ya tienes salvo con --force.</p>
        <BloqueCodigo tono="claro" url="Desde la raíz de tu proyecto" codigo={CLI} className={`w-full ${SIN_CORTE}`} />
        <p className={TEXTO}>Una sola vez por proyecto: los estilos y tokens en tu globals.css, el alias @/* a ./src/* en tsconfig.json y los proveedores (ver Temas y apariencia).</p>
      </Variante>
      <Variante titulo="2. Como paquete npm, desde un tag">
        <p className={TEXTO}>No está en el registro de npm: se instala desde GitHub. @base-ui/react y next-themes son peerDependencies. Con pnpm 10 o posterior hay que aprobar su script de construcción.</p>
        <BloqueCodigo tono="claro" url="Instalar" codigo={`npm install github:bacsystem/khipu-design-system#v${version}`} className={`w-full ${SIN_CORTE}`} />
        <BloqueCodigo tono="claro" url="globals.css" codigo={CSS} className={`w-full ${SIN_CORTE}`} />
      </Variante>
      <Variante titulo="3. Copiando los archivos">
        <p className={TEXTO}>Copia src/components/ y src/lib/ completos a tu src/ e instala tú las dependencias.</p>
        <BloqueCodigo tono="claro" url="Dependencias" codigo={DEPENDENCIAS} className={`w-full ${SIN_CORTE}`} />
      </Variante>
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
