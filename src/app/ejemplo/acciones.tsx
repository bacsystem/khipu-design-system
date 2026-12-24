"use client";

import { BookOpenIcon, PlusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Formulario } from "@/components/formularios/campo";
import { CabeceraDialogo, PieDialogo } from "@/components/patrones/cabecera-dialogo";
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, CAMPO, ETIQUETA_CAMPO, AYUDA_CAMPO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

/** Acciones contextuales de la top bar: máximo dos secundarias + una principal. */
export function AccionesEjemplo({ principal, secundaria }: { principal: string; secundaria: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={cn(secundaria, "hidden lg:inline-flex")}>
        <BookOpenIcon className="size-4" />
        Referencia técnica
      </button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogTrigger className={principal}>
          <PlusIcon weight="bold" className="size-4" />
          Nuevo documento
        </DialogTrigger>
        <DialogContent className="gap-0 p-0">
          <CabeceraDialogo icon={PlusIcon} titulo="Nuevo documento" descripcion="Formulario de ejemplo con las recetas del kit" />
          <Formulario
            id="ej-documento"
            className="px-5 py-4"
            onSubmit={(e) => {
              e.preventDefault();
              setAbierto(false);
            }}
          >
            <div className="grid gap-1.5">
              <label htmlFor="ej-serie" className={ETIQUETA_CAMPO}>
                Serie
              </label>
              <input id="ej-serie" className={cn(CAMPO, "font-mono")} placeholder="F001" maxLength={4} />
              <span className={AYUDA_CAMPO}>4 caracteres alfanuméricos</span>
            </div>
            <div className="grid content-start gap-1.5">
              <label htmlFor="ej-numero" className={ETIQUETA_CAMPO}>
                Número inicial
              </label>
              <input id="ej-numero" className={cn(CAMPO, "font-mono")} inputMode="numeric" placeholder="1" />
            </div>
          </Formulario>
          <PieDialogo>
            <button type="button" onClick={() => setAbierto(false)} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
            <button type="button" onClick={() => setAbierto(false)} className={BOTON_SECUNDARIO}>
              Guardar como borrador
            </button>
            <button type="submit" form="ej-documento" className={BOTON_PRIMARIO}>
              Guardar
            </button>
          </PieDialogo>
        </DialogContent>
      </Dialog>
    </>
  );
}
