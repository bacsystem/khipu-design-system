import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/boton-copiar/demo";

const CODIGO = `import { BotonCopiar } from "khipu-design-system/patrones/boton-copiar";

<BotonCopiar texto="ana@acme.example" titulo="Copiar correo" />
<BotonCopiar texto="ana@acme.example" etiqueta />`;

export default function BotonCopiarPage() {
  return (
    <PaginaComponente slug="boton-copiar" modulo="patrones/boton-copiar" codigo={CODIGO} seccion={"Botón copiar (`patrones/boton-copiar.tsx`)"}>
      <Demo />
    </PaginaComponente>
  );
}
