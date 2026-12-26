"use client";

import { UserPlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { CabeceraDialogo, PieDialogo } from "@/components/patrones/cabecera-dialogo";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ACCION_SECUNDARIA, BOTON_PRIMARIO } from "@/lib/estilos";

export function DialogoDeMuestra() {
  const [abierto, setAbierto] = useState(false);
  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger className={ACCION_SECUNDARIA}>Abrir diálogo</DialogTrigger>
      <DialogContent className="gap-0 p-0">
        <CabeceraDialogo icon={UserPlusIcon} titulo="Invitar a una persona" descripcion="Recibirá un correo con el enlace." />
        <PieDialogo>
          <button type="button" className={BOTON_PRIMARIO} onClick={() => setAbierto(false)}>
            Entendido
          </button>
        </PieDialogo>
      </DialogContent>
    </Dialog>
  );
}
