import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConError, Deshabilitada, Lista, Tarjetas } from "@/app/(docs)/componentes/opciones/demos";

const CODIGO = `import { Campo } from "khipu-design-system/formularios/campo";
import { GrupoOpciones } from "khipu-design-system/formularios/opciones";

<Campo id="plan" etiqueta="Plan">
  <GrupoOpciones id="plan" nombre="plan" estilo="tarjetas" valor={plan} onCambio={setPlan} opciones={opciones} />
</Campo>`;

export default function OpcionesPage() {
  return (
    <PaginaComponente slug="opciones" modulo="formularios/opciones" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Lista">
        <Lista />
      </Variante>
      <Variante titulo="Tarjetas">
        <Tarjetas />
      </Variante>
      <Variante titulo="Opción deshabilitada">
        <Deshabilitada />
      </Variante>
      <Variante titulo="Error">
        <ConError />
      </Variante>
    </PaginaComponente>
  );
}
