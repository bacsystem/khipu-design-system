"use client";

import { HouseIcon, KeyIcon, ListNumbersIcon, PlusIcon, ReceiptIcon } from "@phosphor-icons/react";
import { BarraInferior } from "@/components/nav/barra-inferior";
import { SidebarApp } from "@/app/ejemplos/sidebar-app";

// Las entradas de la barra las decide la app (aquí, dos rutas de la demo y dos entradas sin `href`: pendientes); «Más» abre el mismo SidebarContent completo en un cajón.
// Los iconos son funciones: por eso esto es un componente CLIENTE y el layout de servidor solo lo coloca.
export function BarraInferiorApp() {
  return (
    <BarraInferior
      items={[
        { href: "/ejemplos/facturacion", label: "Inicio", icon: ReceiptIcon, exacto: true },
        { href: "/ejemplos/series", label: "Series", icon: ListNumbersIcon },
        { label: "Empresa", icon: HouseIcon },
        { label: "API keys", icon: KeyIcon },
      ]}
      mas={{ etiqueta: "Más", contenido: <SidebarApp /> }}
      accion={{ href: "/ejemplos/series", etiqueta: "Nueva serie", icono: PlusIcon }}
    />
  );
}
