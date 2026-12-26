"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { Casilla } from "@/components/formularios/casilla";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { ACCION_SECUNDARIA, BOTON_PRIMARIO } from "@/lib/estilos";

export function Demo() {
  return (
    <Variante titulo="Sube desde abajo y se cierra arrastrando, con Escape o con su botón">
      <Drawer>
        <DrawerTrigger className={ACCION_SECUNDARIA}>Abrir filtros</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Filtros</DrawerTitle>
            <DrawerDescription>Elige qué proyectos ver.</DrawerDescription>
          </DrawerHeader>
          <div className="grid gap-3 px-4">
            <Casilla id="drawer-activos" etiqueta="Activos" defaultChecked />
            <Casilla id="drawer-archivados" etiqueta="Archivados" />
          </div>
          <DrawerFooter>
            <DrawerClose className={BOTON_PRIMARIO}>Aplicar</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Variante>
  );
}
