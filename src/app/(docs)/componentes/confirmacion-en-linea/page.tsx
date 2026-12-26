import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { ConfirmacionCorrecta, ConfirmacionConError } from "./demos";

const CODIGO = `import { ConfirmacionEnLinea } from "khipu-design-system/patrones/confirmacion-en-linea";

<ConfirmacionEnLinea
  etiqueta="Revocar"
  pregunta="¿Revocar de forma permanente?"
  confirmar="Sí, revocar"
  onConfirmar={async () => (await revocar()).error ?? null}
/>`;

export default function ConfirmacionEnLineaPage() {
  return (
    <PaginaComponente slug="confirmacion-en-linea" modulo="patrones/confirmacion-en-linea" seccion="15. Diálogos (`ui/dialog.tsx`, base-ui)" codigo={CODIGO}>
      <Variante titulo="Confirmar">
        <ConfirmacionCorrecta />
      </Variante>
      <Variante titulo="Con error">
        <ConfirmacionConError />
      </Variante>
    </PaginaComponente>
  );
}
