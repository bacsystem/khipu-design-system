"use client";

import { CopyIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuSubmenu, MenuSubmenuContent, MenuSubmenuTrigger, MenuTrigger } from "@/components/ui/menu";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function Demo() {
  const [orden, setOrden] = useState("nombre");
  const [archivados, setArchivados] = useState(false);
  return (
    <>
      <Variante titulo="Acciones, submenú, deshabilitada y destructiva">
        <Menu>
          <MenuTrigger className={ACCION_SECUNDARIA}>Acciones</MenuTrigger>
          <MenuContent side="bottom">
            <MenuItem onClick={() => toast.info("Renombrar")}>
              <PencilSimpleIcon /> Renombrar
            </MenuItem>
            <MenuSubmenu>
              <MenuSubmenuTrigger>
                <CopyIcon /> Copiar a
              </MenuSubmenuTrigger>
              <MenuSubmenuContent>
                <MenuItem onClick={() => toast.info("Copiado a Diseño")}>Diseño</MenuItem>
                <MenuItem onClick={() => toast.info("Copiado a Soporte")}>Soporte</MenuItem>
              </MenuSubmenuContent>
            </MenuSubmenu>
            <MenuItem disabled title="Compartir: próximamente">
              Compartir
            </MenuItem>
            <MenuSeparator />
            <MenuItem variant="destructive" onClick={() => toast.info("Eliminar")}>
              <TrashIcon /> Eliminar
            </MenuItem>
          </MenuContent>
        </Menu>
      </Variante>
      <Variante titulo="Opciones que se eligen y se marcan">
        <Menu>
          <MenuTrigger className={ACCION_SECUNDARIA}>Vista</MenuTrigger>
          <MenuContent side="bottom">
            <MenuGroup>
              <MenuGroupLabel>Ordenar por</MenuGroupLabel>
              <MenuRadioGroup value={orden} onValueChange={setOrden}>
                <MenuRadioItem value="nombre">Nombre</MenuRadioItem>
                <MenuRadioItem value="fecha">Fecha</MenuRadioItem>
              </MenuRadioGroup>
            </MenuGroup>
            <MenuSeparator />
            <MenuCheckboxItem checked={archivados} onCheckedChange={setArchivados}>
              Ver archivados
            </MenuCheckboxItem>
          </MenuContent>
        </Menu>
        <span role="status" className="self-center text-etiqueta text-muted-foreground">
          Orden: {orden}. Archivados: {archivados ? "visibles" : "ocultos"}.
        </span>
      </Variante>
    </>
  );
}
