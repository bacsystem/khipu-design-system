"use client";

import { ChartBarIcon, FolderIcon, GearIcon, UsersIcon } from "@phosphor-icons/react";
import { LogoMarca } from "@/components/nav/logo";
import { ChipSidebar, SidebarContent, TarjetaPieDeshabilitada } from "@/components/nav/sidebar";
import { SidebarNav, type GrupoNav } from "@/components/nav/sidebar-nav";

const GRUPOS: GrupoNav[] = [
  {
    titulo: "Trabajo",
    items: [
      { href: "/componentes/sidebar", label: "Proyectos", icon: FolderIcon, exacto: true },
      { href: "/componentes/shell", label: "Equipo", icon: UsersIcon, exacto: true },
      { label: "Informes", icon: ChartBarIcon },
    ],
  },
];

const PLEGABLES: GrupoNav[] = [
  { titulo: "Ajustes", id: "muestra-ajustes", colapsable: true, abiertoPorDefecto: true, items: [{ label: "General", icon: GearIcon }, { label: "Miembros", icon: UsersIcon }] },
  { titulo: "Informes", id: "muestra-informes", colapsable: true, items: [{ label: "Actividad", icon: ChartBarIcon }] },
];

export function SidebarCompleto() {
  return (
    <div className="h-[420px] w-[248px] max-w-full overflow-hidden rounded-xl border border-borde-tarjeta bg-sidebar text-sidebar-foreground">
      <SidebarContent
        marca={<LogoMarca nombre="acme" sufijo=".app" href="/componentes/sidebar" />}
        chip={<ChipSidebar>v1.0</ChipSidebar>}
        grupos={GRUPOS}
        etiquetaMenu="Menú de muestra"
        pie={<TarjetaPieDeshabilitada titulo="Espacio usado" title="Espacio usado: próximamente" />}
      />
    </div>
  );
}

/** `SidebarNav` suelto, con su propia clave para no pisar los grupos que recuerda el menú de este sitio. */
export function GruposPlegables() {
  return (
    <div className="w-[248px] max-w-full rounded-xl border border-borde-tarjeta bg-sidebar text-sidebar-foreground">
      <SidebarNav grupos={PLEGABLES} etiqueta="Menú plegable de muestra" claveAlmacenamiento="khipu-muestra-grupos" />
    </div>
  );
}
