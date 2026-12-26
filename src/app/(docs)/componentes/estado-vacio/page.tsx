import { MagnifyingGlassIcon, TrayIcon } from "@phosphor-icons/react/dist/ssr";
import { EstadoVacio } from "@/components/feedback/estado-vacio";
import { BOTON_PRIMARIO } from "@/lib/estilos";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { TrayIcon } from "@phosphor-icons/react";
import { EstadoVacio } from "khipu-design-system/feedback/estado-vacio";

<EstadoVacio icon={TrayIcon} titulo="Sin tareas todavía" accion={<button type="button">Nueva tarea</button>}>
  Cuando crees la primera aparecerá aquí.
</EstadoVacio>`;

export default function EstadoVacioPage() {
  return (
    <PaginaComponente slug="estado-vacio" modulo="feedback/estado-vacio" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Con acción">
        <div className="w-full">
          <EstadoVacio icon={TrayIcon} titulo="Sin tareas todavía" accion={<button type="button" className={BOTON_PRIMARIO}>Nueva tarea</button>}>
            Cuando crees la primera aparecerá aquí.
          </EstadoVacio>
        </div>
      </Variante>
      <Variante titulo="Solo el aviso">
        <div className="w-full">
          <EstadoVacio icon={MagnifyingGlassIcon} titulo="Nada coincide con tu búsqueda" />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
