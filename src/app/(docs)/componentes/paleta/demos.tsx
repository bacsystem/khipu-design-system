"use client";

import { BookOpenIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "@/components/feedback/toast";
import { Paleta } from "@/components/navegacion/paleta";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

/** En este sitio ⌘K abre el buscador de la documentación; la muestra se abre con su botón. */
export function PaletaDeMuestra() {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button type="button" className={ACCION_SECUNDARIA} onClick={() => setAbierta(true)}>
        Abrir la paleta
      </button>
      <p className="w-full text-control text-muted-foreground">En una aplicación se abre con ⌘K o Ctrl+K; en este sitio ese atajo abre el buscador de la documentación.</p>
      <Paleta
        open={abierta}
        onOpenChange={setAbierta}
        comandos={[
          { id: "inicio", label: "Introducción", grupo: "Ir a", icon: BookOpenIcon, href: "/" },
          { id: "nueva", label: "Nueva tarea", grupo: "Acciones", icon: PlusIcon, onSelect: () => toast.info("Nueva tarea") },
        ]}
      />
    </>
  );
}
