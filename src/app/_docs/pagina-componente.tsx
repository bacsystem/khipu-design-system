import type { ReactNode } from "react";
import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { Pagina } from "@/components/nav/shell";
import { FOCO, TARJETA } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { buscarEntrada } from "@/app/_docs/catalogo";
import { anclaDeSeccion, comandoAdd } from "@/app/_docs/referencias";

/** En el teléfono un comando o una ruta larga se parte en líneas en vez de quedar fuera de la vista. */
export const SIN_CORTE = "[&_pre]:whitespace-pre-wrap [&_pre]:break-words";

export function CabeceraDocumentacion({ titulo, descripcion }: { titulo: string; descripcion: string }) {
  return (
    <header className="px-1 pt-1">
      <h1 className="text-titulo-pagina text-foreground">{titulo}</h1>
      <p className="mt-0.5 text-cuerpo text-muted-foreground">{descripcion}</p>
    </header>
  );
}

/** El enlace a la sección de `docs/design-system.md` cuyo título es `seccion`. */
export function EnlaceDiseno({ seccion }: { seccion: string }) {
  return (
    <p className="px-1 text-control text-muted-foreground">
      Reglas de diseño:{" "}
      <a
        href={`https://github.com/bacsystem/khipu-design-system/blob/main/docs/design-system.md#${anclaDeSeccion(seccion)}`}
        target="_blank"
        rel="noreferrer"
        className={cn("rounded-sm font-medium text-foreground underline underline-offset-4", FOCO)}
      >
        {seccion.replaceAll("`", "")}
      </a>
    </p>
  );
}

/**
 * La plantilla de una página de componente. Título y descripción salen del catálogo por su `slug`.
 *
 * - `modulo`: la ruta del componente bajo `src/components` («ui/button»); varios si la página documenta varios.
 * - `codigo`: el fragmento que el lector copia.
 * - `seccion`: el título de su sección en `docs/design-system.md`, sin las almohadillas («9. Botones»). Sin ella no hay enlace.
 * - `children`: las variantes y los estados, cada uno en una `Variante`.
 */
export function PaginaComponente({ slug, modulo, codigo, seccion, children }: { slug: string; modulo: string | string[]; codigo: string; seccion?: string; children: ReactNode }) {
  const { entrada } = buscarEntrada(slug);
  const modulos = [modulo].flat();
  return (
    <Pagina>
      <CabeceraDocumentacion titulo={entrada.titulo} descripcion={entrada.descripcion} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <BloqueCodigo tono="claro" url="Importar desde el paquete" codigo={modulos.map((m) => `khipu-design-system/${m}`).join("\n")} className={SIN_CORTE} />
        <BloqueCodigo tono="claro" url="Copiar al proyecto" codigo={comandoAdd(modulos)} className={SIN_CORTE} />
      </div>
      {children}
      <BloqueCodigo url="Código" codigo={codigo} />
      {seccion ? <EnlaceDiseno seccion={seccion} /> : null}
    </Pagina>
  );
}

/** Una variante o un estado del componente, con su título. */
export function Variante({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className={cn(TARJETA, "grid gap-3 px-5 py-4")}>
      <h2 className="text-titulo text-foreground">{titulo}</h2>
      <div className="flex min-w-0 flex-wrap items-start gap-3">{children}</div>
    </section>
  );
}
