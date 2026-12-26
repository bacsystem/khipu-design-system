import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConMoneda, Estados, NoAdivina } from "@/app/(docs)/componentes/monto/demos";

const CODIGO = `import { EntradaMonto } from "khipu-design-system/formularios/entrada-monto";

<EntradaMonto id="presupuesto" valor={monto} onCambio={setMonto} moneda={moneda} onMoneda={setMoneda} />`;

export default function MontoPage() {
  return (
    <PaginaComponente slug="monto" modulo="formularios/entrada-monto" seccion={"20. Kit reutilizable"} codigo={CODIGO}>
      <Variante titulo="Con moneda">
        <ConMoneda />
      </Variante>
      <Variante titulo="No adivina ni redondea">
        <NoAdivina />
      </Variante>
      <Variante titulo="Con signo, error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
