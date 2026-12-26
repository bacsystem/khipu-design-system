"use client";

import { ChartBarIcon, HouseIcon, PlusIcon, UsersIcon } from "@phosphor-icons/react";
import { BarraInferior } from "@/components/nav/barra-inferior";
import { MobileNav } from "@/components/nav/mobile-nav";

export function BarraDeMuestra() {
  return (
    <div className="w-full min-w-0 md:hidden">
      <BarraInferior
        etiqueta="Navegación de muestra"
        items={[
          { href: "/componentes/barra-inferior", label: "Inicio", icon: HouseIcon, exacto: true },
          { href: "/componentes/shell", label: "Equipo", icon: UsersIcon, exacto: true },
          { label: "Informes", icon: ChartBarIcon },
        ]}
        mas={{ etiqueta: "Más", contenido: <p className="p-4 text-control text-muted-foreground">Aquí va el menú completo.</p> }}
        accion={{ href: "/componentes/barra-inferior", etiqueta: "Nuevo proyecto", icono: PlusIcon }}
      />
    </div>
  );
}

/** La hamburguesa abre en un cajón lo que se le pase; se cierra al navegar. */
export function CajonDeMuestra() {
  return (
    <MobileNav etiqueta="Abrir el menú de muestra" etiquetaCajon="Menú de muestra">
      <p className="p-4 text-control text-muted-foreground">Aquí va el menú completo, por ejemplo un SidebarContent.</p>
    </MobileNav>
  );
}
