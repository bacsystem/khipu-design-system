"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { toast } from "@/components/feedback/toast";
import { ACCION_PRINCIPAL, TopBar, type Miga } from "@/components/nav/top-bar";

const MIGAS: Miga[] = [{ prefijo: "/componentes/top-bar", seccion: "Trabajo", pagina: "Proyectos" }];
const MARCO = "w-full min-w-0 overflow-hidden rounded-xl border border-border bg-background";

export function BarraSuperior() {
  return (
    <div className={MARCO}>
      <TopBar
        migas={MIGAS}
        migaComoTitulo={false}
        etiquetaUbicacion="Ubicación de muestra con acciones"
        pills={[{ texto: "Modo de prueba", tono: "aviso" }]}
        buscador={{ placeholder: "Buscar…", onClick: () => toast.info("Aquí se abre tu buscador") }}
        acciones={
          <button type="button" className={ACCION_PRINCIPAL} onClick={() => toast.info("Nuevo proyecto")}>
            <PlusIcon weight="bold" className="size-4" />
            Nuevo
          </button>
        }
      />
    </div>
  );
}

/** Sin `onClick` el buscador sale deshabilitado. */
export function BarraSinBuscador() {
  return (
    <div className={MARCO}>
      <TopBar migas={MIGAS} migaComoTitulo={false} etiquetaUbicacion="Ubicación de muestra sin buscador" buscador={{ placeholder: "Buscar…", title: "Búsqueda: próximamente" }} />
    </div>
  );
}
