import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { FUENTES } from "@/components/apariencia-opciones";
import { TITULO_DISPLAY, TITULO_DISPLAY_SECCION } from "@/lib/estilos";
import { cn } from "@/lib/utils";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { Variante } from "@/app/_docs/pagina-componente";
import { familia } from "@/app/_docs/tokens";
import { CLASES_DE_TEXTO } from "@/app/_docs/clases-tema";

const CODIGO = `import { TITULO_DISPLAY } from "khipu-design-system/lib/estilos";

<div>
  <h1 className={TITULO_DISPLAY}>Solo en páginas públicas</h1>
  <h2 className="text-titulo">Título de tarjeta</h2>
  <p className="text-cuerpo">Texto corrido.</p>
</div>`;

export default function TipografiaPage() {
  return (
    <PaginaGuia slug="tipografia" seccion="3. Tipografía">
      <Variante titulo="Escala">
        <ul className="grid w-full gap-3">
          {familia("text")
            .filter(({ nombre }) => !nombre.startsWith("display"))
            .map(({ nombre, valor }) => (
              <li key={nombre} className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className={cn(CLASES_DE_TEXTO[nombre], "text-foreground")}>Una frase de muestra 0123</span>
                <span className="font-mono text-etiqueta text-muted-foreground">
                  text-{nombre} · {valor}
                </span>
              </li>
            ))}
        </ul>
      </Variante>
      <Variante titulo="Títulos display">
        {/* Solo en landing y páginas públicas. Aquí van en <p> para no meterse entre los títulos de la página. */}
        <div className="grid w-full gap-3">
          <p className={cn(TITULO_DISPLAY, "text-foreground")}>Todo en un mismo lugar</p>
          <p className={cn(TITULO_DISPLAY_SECCION, "text-foreground")}>Lo que necesitas para trabajar en equipo</p>
          <ul className="font-mono text-etiqueta break-words text-muted-foreground">
            {familia("text")
              .filter(({ nombre }) => nombre.startsWith("display"))
              .map(({ nombre, valor }) => (
                <li key={nombre}>
                  text-{nombre} · {valor}
                </li>
              ))}
          </ul>
        </div>
      </Variante>
      <Variante titulo="Fuentes">
        <ul className="grid w-full gap-2">
          {FUENTES.map((f) => (
            <li key={f.valor} className="text-cuerpo text-foreground" style={{ fontFamily: f.familia }}>
              {f.etiqueta}: Una frase de muestra 0123
            </li>
          ))}
          <li className="font-mono text-cuerpo text-foreground">JetBrains Mono: datos, ids y código 0123</li>
        </ul>
      </Variante>
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
