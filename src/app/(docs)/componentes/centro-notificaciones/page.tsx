import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Campana } from "./demos";

const CODIGO = `import { CentroNotificaciones } from "khipu-design-system/nav/centro-notificaciones";

<CentroNotificaciones notificaciones={notificaciones} onLeer={marcarLeida} onLeerTodas={marcarTodas} verTodas={{ href: rutas.historial, etiqueta: "Ver historial" }} />`;

export default function CentroNotificacionesPage() {
  return (
    <PaginaComponente slug="centro-notificaciones" modulo="nav/centro-notificaciones" seccion="8b. Notificaciones y pestañas de ruta (`nav/centro-notificaciones.tsx`, `navegacion/tabs-ruta.tsx`)" codigo={CODIGO}>
      <Variante titulo="Con sin leer: punto">
        <Campana />
      </Variante>
      <Variante titulo="Con la cifra">
        <Campana mostrarCuenta />
      </Variante>
      <Variante titulo="Vacío">
        <Campana vacio />
      </Variante>
    </PaginaComponente>
  );
}
