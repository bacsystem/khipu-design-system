import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { cn } from "@/lib/utils";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { Variante } from "@/app/_docs/pagina-componente";
import { declaraciones, bloque, familia, leerEstilos } from "@/app/_docs/tokens";
import { CLASES_DE_RADIO } from "@/app/_docs/clases-tema";

const CODIGO = `<div className="flex items-center gap-2">
  <input className="h-control rounded-lg border border-input px-3" aria-label="Nombre" />
  <button type="button" className="h-control rounded-full bg-primary px-4 text-primary-foreground">Guardar</button>
</div>`;

export default function AlturasPage() {
  const radioBase = declaraciones(bloque(leerEstilos("tokens.css"), ":root")).get("radius");
  const espacios = new Map(familia("spacing").map((t) => [t.nombre, t.valor]));
  return (
    <PaginaGuia slug="alturas" seccion="4. Espaciado, radios y elevación">
      <Variante titulo="Una sola altura">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-control items-center rounded-lg bg-secondary px-3 text-control text-foreground">h-control · {espacios.get("control")}</span>
          <span aria-hidden className="size-control rounded-lg bg-secondary" />
          <span className="text-control text-muted-foreground">Todo control interactivo mide lo mismo.</span>
        </div>
        <p className="w-full text-control text-muted-foreground">
          En pantallas táctiles el área de toque llega a <code className="font-mono">{espacios.get("objetivo-tactil")}</code> sin cambiar lo que se ve.
        </p>
      </Variante>
      <Variante titulo="Radios">
        <p className="w-full text-control text-muted-foreground">
          Todos salen de <code className="font-mono">--radius: {radioBase}</code>.
        </p>
        <ul className="flex flex-wrap gap-4">
          {familia("radius").map(({ nombre, valor }) => (
            <li key={nombre} className="grid justify-items-center gap-1">
              <span aria-hidden className={cn(CLASES_DE_RADIO[nombre], "size-16 border border-border bg-secondary")} />
              <span className="font-mono text-etiqueta text-foreground">rounded-{nombre}</span>
              <span className="font-mono text-etiqueta text-muted-foreground">{valor}</span>
            </li>
          ))}
        </ul>
      </Variante>
      <Variante titulo="Elevación y separación">
        <div className="flex flex-wrap gap-4">
          <span className="rounded-lg bg-card px-3 py-2 text-control shadow-xs">shadow-xs</span>
          <span className="rounded-lg bg-card px-3 py-2 text-control shadow-sm">shadow-sm</span>
          <span className="rounded-lg bg-card px-3 py-2 text-control shadow-md">shadow-md</span>
          <span className="rounded-lg bg-card px-3 py-2 text-control shadow-lg">shadow-lg</span>
        </div>
        <p className="w-full text-control text-muted-foreground">La separación usa la escala de espaciado de Tailwind; entre bloques de una página la pone Pagina.</p>
      </Variante>
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
