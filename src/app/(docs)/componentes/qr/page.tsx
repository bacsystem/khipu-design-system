import { CodigoQR } from "@/components/patrones/codigo-qr";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { CodigoQR } from "khipu-design-system/patrones/codigo-qr";

<CodigoQR valor="https://example.com/invitacion/abc123" etiqueta="Código QR de la invitación" />`;

export default function QrPage() {
  return (
    <PaginaComponente slug="qr" modulo="patrones/codigo-qr" seccion="Código QR (`patrones/codigo-qr`)" codigo={CODIGO}>
      <Variante titulo="Tamaño y nivel de corrección">
        <CodigoQR valor="https://example.com/invitacion/abc123" etiqueta="Código QR de la invitación" />
        <CodigoQR valor="https://example.com/descargas/informe" etiqueta="Código QR del enlace de descarga" tamano={128} nivelCorreccion="Q" />
      </Variante>
    </PaginaComponente>
  );
}
