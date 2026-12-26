"use client";

import { useState, type FormEvent } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { Campo, Entrada } from "@/components/formularios/campo";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ACCION_SECUNDARIA, BOTON_PRIMARIO, BOTON_SECUNDARIO } from "@/lib/estilos";

function NuevoProyecto() {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState<string>();

  function crear(e: FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("Escribe un nombre.");
      return;
    }
    setAbierto(false);
    toast.ok("Proyecto creado", nombre.trim());
  }

  return (
    <Dialog
      open={abierto}
      onOpenChange={(v) => {
        setAbierto(v);
        if (v) {
          setNombre("");
          setError(undefined);
        }
      }}
    >
      <DialogTrigger className={ACCION_SECUNDARIA}>Nuevo proyecto</DialogTrigger>
      <DialogContent>
        <form onSubmit={crear} noValidate>
          <DialogHeader>
            <DialogTitle>Nuevo proyecto</DialogTitle>
            <DialogDescription>Un clic fuera no lo cierra: lo escrito no se pierde.</DialogDescription>
          </DialogHeader>
          <div className="px-4">
            <Campo id="dialog-nombre" etiqueta="Nombre" error={error}>
              <Entrada
                id="dialog-nombre"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setError(undefined);
                }}
              />
            </Campo>
          </div>
          <DialogFooter>
            <button type="submit" className={BOTON_PRIMARIO}>
              Crear
            </button>
            <DialogClose className={BOTON_SECUNDARIO}>Cancelar</DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function Demo() {
  return (
    <>
      <Variante titulo="Con formulario y error">
        <NuevoProyecto />
      </Variante>
      <Variante titulo="Informativo: se cierra con un clic fuera y no muestra la X">
        <Dialog disablePointerDismissal={false}>
          <DialogTrigger className={ACCION_SECUNDARIA}>Ver novedades</DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Novedades</DialogTitle>
              <DialogDescription>Ahora puedes archivar proyectos terminados.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose className={BOTON_PRIMARIO}>Entendido</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Variante>
    </>
  );
}
