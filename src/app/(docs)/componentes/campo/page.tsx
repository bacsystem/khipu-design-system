import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConAyuda, ConError, EnColumnas } from "@/app/(docs)/componentes/campo/demos";

const CODIGO = `import { Campo, Entrada } from "khipu-design-system/formularios/campo";

<Campo id="nombre" etiqueta="Nombre" ayuda="Como aparece en tu perfil" error={error}>
  <Entrada id="nombre" />
</Campo>`;

export default function CampoPage() {
  return (
    <PaginaComponente slug="campo" modulo="formularios/campo" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Etiqueta y ayuda">
        <ConAyuda />
      </Variante>
      <Variante titulo="Error">
        <ConError />
      </Variante>
      <Variante titulo="Formulario en columnas">
        <EnColumnas />
      </Variante>
    </PaginaComponente>
  );
}
