"use client";

import { Interruptor } from "@/components/formularios/casilla";

export function Basico() {
  return (
    <div className="grid gap-3">
      <Interruptor id="d-interruptor" etiqueta="Notificar por correo" descripcion="Cuando cambie una tarea" defaultChecked />
      <Interruptor id="d-interruptor-apagado" etiqueta="Modo concentración" />
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid gap-3">
      <Interruptor id="d-interruptor-error" etiqueta="Publicar el perfil" invalido />
      <Interruptor id="d-interruptor-off" etiqueta="Sincronizar" disabled defaultChecked />
    </div>
  );
}
