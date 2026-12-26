"use client";

import { toast } from "@/components/feedback/toast";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function TonosDeToast() {
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.ok("Proyecto creado", "Ya puedes invitar a tu equipo.")}>
        Correcto
      </button>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.info("Hay 3 tareas nuevas")}>
        Informativo
      </button>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.aviso("Quedan 3 días de prueba")}>
        Aviso
      </button>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.error("No se pudo guardar", "Revisa tu conexión.")}>
        Error
      </button>
    </>
  );
}

export function ToastConAccion() {
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.info("Tarea archivada", undefined, { etiqueta: "Deshacer", onClick: () => toast.ok("Tarea restaurada") })}>
        Con acción
      </button>
      <button
        type="button"
        className={ACCION_SECUNDARIA}
        onClick={() => toast.promise(new Promise((resolver) => setTimeout(resolver, 1500)), { cargando: "Guardando…", ok: "Guardado", error: "No se pudo guardar" })}
      >
        Con promesa
      </button>
    </>
  );
}
