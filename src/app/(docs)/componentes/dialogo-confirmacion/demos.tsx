"use client";

import { PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "@/components/feedback/toast";
import { DialogoConfirmacion } from "@/components/navegacion/dialogo-confirmacion";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

const esperar = () => new Promise((resolver) => setTimeout(resolver, 1200));

export function ConfirmarEliminacion() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Eliminar proyecto
      </button>
      <DialogoConfirmacion
        open={abierto}
        onOpenChange={setAbierto}
        titulo="Eliminar proyecto"
        descripcion="Esta acción no se puede deshacer."
        textoConfirmar="Sí, eliminar"
        onConfirmar={async () => {
          await esperar();
          toast.ok("Proyecto eliminado");
        }}
      >
        Se borrarán sus tareas y archivos.
      </DialogoConfirmacion>
    </>
  );
}

export function ConfirmarPublicacion() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Publicar página
      </button>
      <DialogoConfirmacion
        open={abierto}
        onOpenChange={setAbierto}
        icon={PaperPlaneTiltIcon}
        destructiva={false}
        titulo="Publicar página"
        textoConfirmar="Publicar"
        onConfirmar={() => {
          toast.ok("Página publicada");
        }}
      >
        Cualquiera con el enlace podrá verla.
      </DialogoConfirmacion>
    </>
  );
}

/** `onConfirmar` devuelve el mensaje de error: el diálogo lo muestra y sigue abierto. */
export function ConfirmarConError() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Eliminar equipo
      </button>
      <DialogoConfirmacion
        open={abierto}
        onOpenChange={setAbierto}
        titulo="Eliminar equipo"
        textoConfirmar="Sí, eliminar"
        onConfirmar={async () => {
          await esperar();
          return "El equipo todavía tiene miembros.";
        }}
      >
        Antes de eliminarlo hay que sacar a sus miembros.
      </DialogoConfirmacion>
    </>
  );
}
