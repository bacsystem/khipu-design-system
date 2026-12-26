import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { FUENTES, PALETAS, TONOS_OSCURO } from "@/components/apariencia-opciones";
import { DISENOS } from "@/components/disenos";
import { SelectorApariencia } from "@/components/nav/selector-apariencia";
import { SelectorDiseno } from "@/components/nav/selector-diseno";
import { ThemeToggle } from "@/components/nav/theme-toggle";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { SIN_CORTE, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { Providers } from "khipu-design-system/providers";
import { ScriptDiseno } from "khipu-design-system/script-diseno";

<html lang="es" suppressHydrationWarning>
  <head>
    <ScriptDiseno />
  </head>
  <body>
    <Providers>{children}</Providers>
  </body>
</html>`;

const MARCA = `:root { --primary: #0f5c5e; }
.dark { --primary: #5cc8c2; }`;

const LISTAS = [
  { titulo: "Paletas", opciones: PALETAS },
  { titulo: "Tonos del modo oscuro", opciones: TONOS_OSCURO },
  { titulo: "Tipografías", opciones: FUENTES },
  { titulo: "Diseños", opciones: DISENOS },
];

export default function TemasPage() {
  return (
    <PaginaGuia slug="temas" seccion="Apariencia">
      <Variante titulo="Pruébalo">
        <p className="w-full text-control text-muted-foreground">Cambia la apariencia de este sitio y se recuerda en el navegador.</p>
        <div className="grid w-full max-w-xs gap-1.5">
          <ThemeToggle conTexto />
          <SelectorDiseno />
          <SelectorApariencia />
        </div>
      </Variante>
      <Variante titulo="Lo que hay">
        <dl className="grid gap-2">
          {LISTAS.map(({ titulo, opciones }) => (
            <div key={titulo}>
              <dt className="text-control font-medium text-foreground">{titulo}</dt>
              <dd className="text-control text-muted-foreground">{opciones.map((o) => o.etiqueta).join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Variante>
      <Variante titulo="Tu marca">
        <p className="w-full text-control text-muted-foreground">Redefine los tokens después de importar los estilos, en :root y en .dark. No copies ni edites componentes.</p>
        <BloqueCodigo tono="claro" url="globals.css" codigo={MARCA} className={`w-full ${SIN_CORTE}`} />
      </Variante>
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
