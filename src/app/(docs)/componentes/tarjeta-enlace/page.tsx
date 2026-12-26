import { BookOpenIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { TarjetaEnlace } from "@/components/patrones/tarjeta-enlace";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { TarjetaEnlaceConAccion } from "./demos";

const CODIGO = `import { FolderIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { TarjetaEnlace } from "khipu-design-system/patrones/tarjeta-enlace";

<TarjetaEnlace titulo="Proyectos" descripcion="Todo lo que está en curso." icono={<FolderIcon />} render={<Link href={rutas.proyectos} />} />`;

export default function TarjetaEnlacePage() {
  return (
    <PaginaComponente slug="tarjeta-enlace" modulo="patrones/tarjeta-enlace" seccion="Tarjeta enlace (`patrones/tarjeta-enlace`)" codigo={CODIGO}>
      <Variante titulo="Toda la tarjeta es el enlace">
        <div className="grid w-full gap-3 rounded-xl bg-background p-3 sm:grid-cols-2">
          <TarjetaEnlace titulo="Introducción" descripcion="Volver al inicio de la documentación." icono={<BookOpenIcon />} render={<Link href="/" />} />
          <TarjetaEnlaceConAccion />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
