"use client";

import { BellIcon, LockKeyIcon, TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { AvisoResponsivo, CabeceraAviso, PieAviso } from "@/components/patrones/aviso-responsivo";
import { ACCION_SECUNDARIA, BOTON_DESTRUCTIVO, BOTON_PRIMARIO, BOTON_SECUNDARIO } from "@/lib/estilos";

/** Hoja inferior en pantallas angostas y diálogo desde 640 px. Escape cierra. */
export function AvisoDescartable() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Abrir aviso
      </button>
      <AvisoResponsivo open={abierto} onOpenChange={setAbierto}>
        <CabeceraAviso icon={BellIcon} titulo="Activa las notificaciones" descripcion="Te avisaremos cuando te asignen una tarea." />
        <PieAviso>
          <button type="button" className={BOTON_PRIMARIO} onClick={() => setAbierto(false)}>
            Entendido
          </button>
        </PieAviso>
      </AvisoResponsivo>
    </>
  );
}

/** Solo se cierra con su botón: ni Escape ni el clic afuera. */
export function AvisoObligatorio() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Abrir aviso obligatorio
      </button>
      <AvisoResponsivo open={abierto} descartable={false}>
        <CabeceraAviso icon={LockKeyIcon} tono="aviso" titulo="Tu sesión terminó" descripcion="Vuelve a iniciar sesión para continuar." />
        <PieAviso>
          <button type="button" className={BOTON_PRIMARIO} onClick={() => setAbierto(false)}>
            Iniciar sesión
          </button>
        </PieAviso>
      </AvisoResponsivo>
    </>
  );
}

/** Tono de peligro: para lo que no se puede deshacer. */
export function AvisoPeligro() {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierto(true)}>
        Abrir aviso de peligro
      </button>
      <AvisoResponsivo open={abierto} onOpenChange={setAbierto}>
        <CabeceraAviso icon={TrashIcon} tono="peligro" titulo="¿Eliminar el proyecto?" descripcion="Se borran sus tareas y no se puede deshacer." />
        <PieAviso>
          <button type="button" className={BOTON_SECUNDARIO} onClick={() => setAbierto(false)}>
            Cancelar
          </button>
          <button type="button" className={BOTON_DESTRUCTIVO} onClick={() => setAbierto(false)}>
            Eliminar
          </button>
        </PieAviso>
      </AvisoResponsivo>
    </>
  );
}
