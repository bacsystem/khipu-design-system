import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { Variante } from "@/app/_docs/pagina-componente";
import { paresDeContraste, tokensDeColor } from "@/app/_docs/tokens";

const CODIGO = `{/* Cada token es una utilidad de Tailwind: bg-*, text-*, border-*, ring-*. */}
<div className="rounded-xl border border-border bg-card p-4 text-foreground">
  <p className="text-muted-foreground">Sin hex ni la paleta de Tailwind.</p>
</div>`;

export default function ColoresPage() {
  const colores = tokensDeColor();
  const pares = paresDeContraste();
  return (
    <PaginaGuia slug="colores" seccion="2. Tokens de color">
      <Variante titulo="Tokens">
        <p className="w-full text-control text-muted-foreground">
          La muestra usa el token tal como se ve ahora, con tu paleta y tu tema; debajo, lo que declara <code className="font-mono">tokens.css</code> en claro y en oscuro. Los pares de texto y fondo los mide{" "}
          <code className="font-mono">npm run check:contraste</code>.
        </p>
        <ul className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {colores.map(({ nombre, claro, oscuro }) => (
            <li key={nombre} className="flex min-w-0 items-start gap-3">
              <span aria-hidden className="size-control shrink-0 rounded-lg border border-border" style={{ background: `var(--${nombre})` }} />
              <div className="min-w-0">
                <p className="font-mono text-control font-medium break-words text-foreground">--{nombre}</p>
                <p className="font-mono text-etiqueta break-words text-muted-foreground">claro: {claro}</p>
                <p className="font-mono text-etiqueta break-words text-muted-foreground">oscuro: {oscuro ?? "el mismo"}</p>
              </div>
            </li>
          ))}
        </ul>
      </Variante>
      <Variante titulo="Pares de texto y fondo">
        <ul className="flex flex-wrap gap-3">
          {pares.map(([texto, fondo]) => (
            <li key={`${texto} ${fondo}`} className="rounded-lg border border-border px-3 py-2 font-mono text-etiqueta" style={{ background: `var(--${fondo})`, color: `var(--${texto})` }}>
              {texto} sobre {fondo}
            </li>
          ))}
        </ul>
      </Variante>
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
