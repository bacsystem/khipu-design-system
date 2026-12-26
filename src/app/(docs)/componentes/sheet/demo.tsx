"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { ListaDatos } from "@/components/datos/lista-datos";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ACCION_SECUNDARIA, BOTON_PRIMARIO } from "@/lib/estilos";

const LADOS = [
  ["right", "Derecha"],
  ["left", "Izquierda"],
  ["top", "Arriba"],
  ["bottom", "Abajo"],
] as const;

export function Demo() {
  return (
    <Variante titulo="Desde cada lado">
      {LADOS.map(([lado, nombre]) => (
        <Sheet key={lado}>
          <SheetTrigger className={ACCION_SECUNDARIA}>{nombre}</SheetTrigger>
          <SheetContent side={lado}>
            <SheetHeader>
              <SheetTitle>Acme</SheetTitle>
              <SheetDescription>Ficha del cliente</SheetDescription>
            </SheetHeader>
            <div className="px-4">
              <ListaDatos datos={[{ etiqueta: "Contacto", valor: "Ana Torres" }, { etiqueta: "Pedidos", valor: "18", mono: true }]} />
            </div>
            <SheetFooter>
              <SheetClose className={BOTON_PRIMARIO}>Listo</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </Variante>
  );
}
