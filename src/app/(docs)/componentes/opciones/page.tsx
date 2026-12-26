import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConError, Lista, Tarjetas } from "@/app/(docs)/componentes/opciones/demos";

const CODIGO = `<GrupoOpciones nombre="plan" estilo="tarjetas" valor={plan} onCambio={setPlan} opciones={opciones} />`;

export default function OpcionesPage() {
  return (
    <PaginaComponente slug="opciones" modulo="formularios/opciones" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Lista">
        <Lista />
      </Variante>
      <Variante titulo="Tarjetas">
        <Tarjetas />
      </Variante>
      <Variante titulo="Error">
        <ConError />
      </Variante>
    </PaginaComponente>
  );
}
