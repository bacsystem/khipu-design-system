"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { Interruptor } from "@/components/formularios/casilla";
import { Popover, PopoverContent, PopoverHeader, PopoverTrigger } from "@/components/ui/popover";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function Demo() {
  return (
    <>
      <Variante titulo="Con cabecera, cierre y controles">
        <Popover>
          <PopoverTrigger className={ACCION_SECUNDARIA}>Preferencias de la vista</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader titulo="Preferencias" descripcion="Solo para esta vista" />
            <Interruptor id="popover-compacta" etiqueta="Vista compacta" />
          </PopoverContent>
        </Popover>
      </Variante>
      <Variante titulo="Otro lado, sin botón de cerrar">
        <Popover>
          <PopoverTrigger className={ACCION_SECUNDARIA}>Ayuda</PopoverTrigger>
          <PopoverContent side="top" align="center">
            <PopoverHeader titulo="Ayuda" conCierre={false} />
            <p className="text-control text-muted-foreground">Se cierra con Escape o con un clic fuera.</p>
          </PopoverContent>
        </Popover>
      </Variante>
      <Variante titulo="Disparador deshabilitado">
        <Popover>
          <PopoverTrigger className={ACCION_SECUNDARIA} disabled title="Compartir: próximamente">
            Compartir
          </PopoverTrigger>
        </Popover>
      </Variante>
    </>
  );
}
