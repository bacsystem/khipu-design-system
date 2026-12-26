"use client";

import { FolderIcon, UsersIcon } from "@phosphor-icons/react";
import { LogoMarca } from "@/components/nav/logo";
import { ProveedorRail } from "@/components/nav/rail";
import { SidebarContent } from "@/components/nav/sidebar";
import type { GrupoNav } from "@/components/nav/sidebar-nav";
import { ID_SIDEBAR } from "@/lib/rail";

const GRUPOS: GrupoNav[] = [
  {
    titulo: "Trabajo",
    items: [
      { href: "/componentes/rail", label: "Proyectos", icon: FolderIcon, exacto: true },
      { href: "/componentes/sidebar", label: "Equipo", icon: UsersIcon, exacto: true },
    ],
  },
];

/** Lo que hace `Shell rail="auto"` alrededor del menú: el proveedor y `data-khipu-rail`, que activa la variante `rail:`. */
export function RailDeMuestra() {
  return (
    <ProveedorRail modo="auto">
      <div data-khipu-rail="auto">
        <div id={ID_SIDEBAR} className="h-[360px] w-[248px] overflow-hidden rounded-xl border border-borde-tarjeta bg-sidebar text-sidebar-foreground rail:w-[64px]">
          <SidebarContent marca={<LogoMarca nombre="acme" href="/componentes/rail" />} grupos={GRUPOS} etiquetaMenu="Menú con rail" />
        </div>
      </div>
    </ProveedorRail>
  );
}
