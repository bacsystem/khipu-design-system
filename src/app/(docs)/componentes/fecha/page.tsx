import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Limites, Simple } from "@/app/(docs)/componentes/fecha/demos";

const CODIGO = `<EntradaFecha id="entrega" valor={fecha} onCambio={setFecha} limpiable />`;

export default function FechaPage() {
  return (
    <PaginaComponente slug="fecha" modulo="formularios/entrada-fecha" seccion={"Fechas"} codigo={CODIGO}>
      <Variante titulo="Elegir una fecha">
        <Simple />
      </Variante>
      <Variante titulo="Con límites y en inglés">
        <Limites />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
