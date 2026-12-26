import type { ReactNode } from "react";
import { Pagina } from "@/components/nav/shell";
import { buscarEntrada } from "@/app/_docs/catalogo";
import { CabeceraDocumentacion, EnlaceDiseno } from "@/app/_docs/pagina-componente";

/** La plantilla de una página de «Empezar» o «Fundamentos»: título y propósito del catálogo, el contenido y su sección de diseño. */
export function PaginaGuia({ slug, seccion, children }: { slug: string; seccion?: string; children: ReactNode }) {
  const { entrada } = buscarEntrada(slug);
  return (
    <Pagina>
      <CabeceraDocumentacion titulo={entrada.titulo} descripcion={entrada.descripcion} />
      {children}
      {seccion ? <EnlaceDiseno seccion={seccion} /> : null}
    </Pagina>
  );
}
