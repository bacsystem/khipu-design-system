"use client";

import { DownloadSimpleIcon, EyeIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { MenuAcciones, type AccionFila } from "@/components/navegacion/menu-acciones";

const avisar = (accion: string) => () => toast.info(accion);

const BASICAS: AccionFila[] = [
  { label: "Ver detalle", icon: EyeIcon, onClick: avisar("Ver detalle") },
  { label: "Ir a los componentes", href: "/" },
  { label: "Eliminar", icon: TrashIcon, destructiva: true, separador: true, onClick: avisar("Eliminar") },
];

const CON_SUBMENU: AccionFila[] = [
  { label: "Exportar", icon: DownloadSimpleIcon, hijos: [{ label: "PDF", onClick: avisar("PDF") }, { label: "CSV", onClick: avisar("CSV") }] },
  { label: "Editar", icon: PencilSimpleIcon, disabled: true, ayuda: "Edición: próximamente" },
];

export function Demo() {
  return (
    <>
      <Variante titulo="Acciones, enlace y acción destructiva">
        <span className="self-center text-control text-foreground">Informe anual</span>
        <MenuAcciones etiqueta="Acciones de Informe anual" acciones={BASICAS} />
      </Variante>
      <Variante titulo="Submenú y acción deshabilitada con su motivo">
        <span className="self-center text-control text-foreground">Plan de trabajo</span>
        <MenuAcciones etiqueta="Acciones de Plan de trabajo" acciones={CON_SUBMENU} />
      </Variante>
    </>
  );
}
