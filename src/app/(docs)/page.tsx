import Link from "next/link";
import { Pagina } from "@/components/nav/shell";
import { FOCO, ROTULO, TARJETA } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { CATALOGO } from "@/app/_docs/catalogo";
import { rutasPublicadas } from "@/app/_docs/paginas";

const ENLACE = "rounded-sm font-medium text-foreground underline underline-offset-4";

export default function IntroduccionPage() {
  const publicadas = new Set(rutasPublicadas());
  return (
    <Pagina>
      <header className="px-1 pt-1">
        <h1 className="text-titulo-pagina text-foreground">Introducción</h1>
        <p className="mt-0.5 max-w-3xl text-cuerpo text-muted-foreground">
          Tokens, componentes y patrones para aplicaciones Next.js con React 19 y Tailwind v4. Cada componente tiene su página; mientras se escriben, todos se ven juntos en la{" "}
          <Link href="/galeria" className={cn(ENLACE, FOCO)}>
            galería
          </Link>
          .
        </p>
      </header>
      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {CATALOGO.map((grupo) => (
          <section key={grupo.id} className={cn(TARJETA, "grid gap-2 px-5 py-4")}>
            <h2 className={ROTULO}>{grupo.titulo}</h2>
            <ul className="grid gap-1.5">
              {grupo.entradas.map((e) => (
                <li key={e.slug} className="text-control">
                  {publicadas.has(e.href) ? (
                    <Link href={e.href} className={cn(ENLACE, FOCO)}>
                      {e.titulo}
                    </Link>
                  ) : (
                    <span aria-disabled="true" title={`${e.titulo}: próximamente`} className="cursor-not-allowed text-muted-foreground">
                      {e.titulo} <span className="text-etiqueta">· pronto</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Pagina>
  );
}
