import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Numero, Simple } from "@/app/(docs)/componentes/decimal/demos";

const CODIGO = `import { EntradaDecimal } from "khipu-design-system/formularios/entrada-decimal";

<EntradaDecimal id="descuento" valor={descuento} onCambio={setDescuento} min={0} max={100} sufijo="%" />`;

export default function DecimalPage() {
  return (
    <PaginaComponente slug="decimal" modulo="formularios/entrada-decimal" seccion={"20. Kit reutilizable"} codigo={CODIGO}>
      <Variante titulo="Porcentaje y enteros">
        <Simple />
      </Variante>
      <Variante titulo="Estado numérico">
        <Numero />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
