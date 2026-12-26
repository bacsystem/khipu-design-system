import { Banner } from "@/components/feedback/banner";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { BannerInteractivo } from "./demos";

const CODIGO = `import { Banner } from "khipu-design-system/feedback/banner";

<Banner tono="aviso" onCerrar={ocultar}>
  Habrá mantenimiento el sábado de 2:00 a 4:00.
</Banner>`;

export default function BannerPage() {
  return (
    <PaginaComponente slug="banner" modulo="feedback/banner" seccion="Botón de cerrar (`ui/boton-cerrar`) y alerta descartable" codigo={CODIGO}>
      <Variante titulo="Tonos">
        <div className="grid w-full gap-2">
          <Banner tono="info">Estrenamos una versión nueva del panel.</Banner>
          <Banner tono="ok">El servicio volvió a la normalidad.</Banner>
          <Banner tono="aviso">Habrá mantenimiento el sábado de 2:00 a 4:00.</Banner>
          <Banner tono="error">Algunas funciones no están disponibles.</Banner>
        </div>
      </Variante>
      <Variante titulo="Con acción y descartable">
        <BannerInteractivo />
      </Variante>
    </PaginaComponente>
  );
}
