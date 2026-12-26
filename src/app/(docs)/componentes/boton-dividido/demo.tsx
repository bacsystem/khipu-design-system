"use client";

import { ClockIcon, FloppyDiskIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { BotonDividido } from "@/components/ui/boton-dividido";
import { MenuItem } from "@/components/ui/menu";

export function Demo() {
  const menu = (
    <>
      <MenuItem onClick={() => toast.info("Publicación programada")}>
        <ClockIcon /> Programar publicación
      </MenuItem>
      <MenuItem onClick={() => toast.info("Borrador guardado")}>
        <FloppyDiskIcon /> Guardar borrador
      </MenuItem>
    </>
  );
  return (
    <>
      <Variante titulo="Variantes">
        <BotonDividido menu={menu} etiqueta="Publicar el artículo" onClick={() => toast.ok("Publicado")}>
          Publicar
        </BotonDividido>
        <BotonDividido variant="outline" menu={menu} etiquetaMas="Más formas de publicar" onClick={() => toast.ok("Publicado")}>
          Publicar
        </BotonDividido>
        <BotonDividido variant="suave" menu={menu} onClick={() => toast.ok("Publicado")}>
          Publicar
        </BotonDividido>
      </Variante>
      <Variante titulo="Deshabilitado: bloquea la acción y el menú">
        <BotonDividido menu={menu} disabled>
          Publicar
        </BotonDividido>
      </Variante>
    </>
  );
}
