import { Alerta } from "@/components/feedback/alerta";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { AlertasInteractivas } from "./demos";

const CODIGO = `import { Alerta } from "khipu-design-system/feedback/alerta";

<Alerta tono="aviso" titulo="Quedan 3 días de prueba" onCerrar={ocultar}>
  Elige un plan para no perder el acceso.
</Alerta>`;

export default function AlertaPage() {
  return (
    <PaginaComponente slug="alerta" modulo="feedback/alerta" seccion="Botón de cerrar (`ui/boton-cerrar`) y alerta descartable" codigo={CODIGO}>
      <Variante titulo="Tonos">
        <div className="grid w-full gap-2">
          <Alerta tono="info" titulo="Entorno de pruebas">Los cambios que hagas aquí no afectan a tus datos reales.</Alerta>
          <Alerta tono="ok">Tu correo quedó verificado.</Alerta>
          <Alerta tono="aviso" titulo="Espacio casi lleno">Has usado el 90 % del almacenamiento.</Alerta>
          <Alerta tono="error" titulo="No se pudo guardar">Revisa tu conexión y vuelve a intentarlo.</Alerta>
        </div>
      </Variante>
      <Variante titulo="Con acción y descartable">
        <AlertasInteractivas />
      </Variante>
    </PaginaComponente>
  );
}
