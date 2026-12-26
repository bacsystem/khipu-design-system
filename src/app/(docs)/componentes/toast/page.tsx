import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { TonosDeToast, ToastConAccion } from "./demos";

const CODIGO = `import { toast } from "khipu-design-system/feedback/toast";

// ToastProvider va una vez en la raíz (lo incluye Providers).
toast.ok("Cambios guardados");
toast.error("No se pudo guardar", "Revisa tu conexión.", { etiqueta: "Reintentar", onClick: guardar });
toast.promise(guardar(), { cargando: "Guardando…", ok: "Guardado", error: "No se pudo guardar" });`;

export default function ToastPage() {
  return (
    <PaginaComponente slug="toast" modulo="feedback/toast" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Tonos">
        <TonosDeToast />
      </Variante>
      <Variante titulo="Con acción y con promesa">
        <ToastConAccion />
      </Variante>
    </PaginaComponente>
  );
}
