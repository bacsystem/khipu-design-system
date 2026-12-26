"use client";

import { BookOpenIcon, KeyIcon, ListNumbersIcon, PackageIcon, ReceiptIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { LogoMarca } from "@/components/nav/logo";
import { MenuUsuario } from "@/components/nav/menu-usuario";
import { SelectorContexto } from "@/components/nav/selector-contexto";
import { ChipSidebar, SidebarContent, TarjetaPieDeshabilitada } from "@/components/nav/sidebar";
import type { GrupoNav } from "@/components/nav/sidebar-nav";

/** Foto de cuenta de la demo: una ilustración local (`public/demo`), no la de una persona real. */
const FOTO_DEMO = "/demo/foto-cuenta.svg";

// Todo lo específico de la app (rutas, textos, iconos, handlers) vive en este componente CLIENTE:
// los iconos de lucide y los callbacks son funciones y no pueden cruzar desde un layout de servidor.
const GRUPOS: GrupoNav[] = [
  {
    titulo: "Operación",
    items: [
      { href: "/ejemplos/facturacion", label: "Documentos", icon: ReceiptIcon },
      { label: "Emitir", icon: PackageIcon },
      { href: "/ejemplos/series", label: "Series", icon: ListNumbersIcon },
    ],
  },
  {
    titulo: "Configuración",
    // Colapsable: el título es un botón; se abre solo si la ruta activa está dentro y se recuerda en localStorage.
    colapsable: true,
    abiertoPorDefecto: true,
    id: "configuracion",
    items: [
      // Sin `href`: aún no hay página, así que salen deshabilitados («próximamente») y no llevan a un 404.
      { label: "Empresa", icon: ShieldCheckIcon },
      { label: "API keys", icon: KeyIcon },
    ],
  },
  {
    // Un menú largo: solo la navegación se desplaza, el usuario del pie sigue a la vista y los grupos se pliegan.
    titulo: "Reportes",
    colapsable: true,
    id: "reportes",
    items: ["Ventas", "Compras", "Impuestos", "Clientes", "Productos", "Cobranzas", "Auditoría", "Exportaciones"].map((label) => ({ label, icon: ReceiptIcon })),
  },
];

export function SidebarApp() {
  return (
    <SidebarContent
      marca={<LogoMarca nombre="miapp" sufijo=".pe" href="/" />}
      chip={<ChipSidebar>v1.0</ChipSidebar>}
      // Acordeón: abrir «Reportes» pliega «Configuración» y al revés, así el menú no crece hasta desplazarse.
      acordeonNav
      selector={
        <SelectorContexto
          items={[
            { id: "a", nombre: "ACME PERÚ S.A.C.", detalle: "RUC 20123456789" },
            { id: "b", nombre: "Comercial Wari E.I.R.L.", detalle: "RUC 20456789123" },
          ]}
          activoId="a"
          etiqueta="Cambiar de empresa"
          onCambio={async (id) => console.log("empresa activa:", id)}
        />
      }
      grupos={GRUPOS}
      pie={<TarjetaPieDeshabilitada titulo="Plan y consumo" title="Plan y consumo: próximamente" />}
      usuario={
        <MenuUsuario
          usuario={{ email: "ana@acme.pe", rol: "Administradora", foto: FOTO_DEMO }}
          acciones={[{ label: "Documentación", icon: BookOpenIcon, href: "https://github.com/bacsystem/khipu-design-system/blob/main/docs/design-system.md", externo: true }]}
          onCerrarSesion={async () => console.log("cerrar sesión")}
        />
      }
    />
  );
}
