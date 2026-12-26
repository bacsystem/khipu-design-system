import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/boton-google/demo";

const CODIGO = `import { BotonGoogle } from "khipu-design-system/patrones/boton-google";

<BotonGoogle
  clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
  texto="continue_with"
  idioma="es"
  onCredencial={(idToken) => verificarEnElServidor(idToken)}
/>`;

export default function BotonGooglePage() {
  return (
    <PaginaComponente slug="boton-google" modulo="patrones/boton-google" codigo={CODIGO} seccion="Botón de Google (`patrones/boton-google`)">
      <Demo />
    </PaginaComponente>
  );
}
