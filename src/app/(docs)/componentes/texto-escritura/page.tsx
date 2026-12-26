import { TextoEscritura } from "@/components/patrones/texto-escritura";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { TextoEscritura } from "khipu-design-system/patrones/texto-escritura";

<h2>
  <span aria-hidden>Hecho para <TextoEscritura palabras={["equipos", "personas"]} /></span>
  <span className="sr-only">Hecho para equipos y personas</span>
</h2>`;

export default function TextoEscrituraPage() {
  return (
    <PaginaComponente slug="texto-escritura" modulo="patrones/texto-escritura" seccion="Texto con escritura (`patrones/texto-escritura`)" codigo={CODIGO}>
      <Variante titulo="Dentro de un título">
        {/* El texto animado es decorativo: el título completo va aparte, para el lector de pantalla. */}
        <p className="text-titulo-pagina text-foreground">
          <span aria-hidden>
            Hecho para{" "}
            <TextoEscritura palabras={["equipos", "estudios", "personas"]} className="rounded-xl bg-acento-superficie px-2 text-acento-superficie-texto" />
          </span>
          <span className="sr-only">Hecho para equipos, estudios y personas</span>
        </p>
      </Variante>
    </PaginaComponente>
  );
}
