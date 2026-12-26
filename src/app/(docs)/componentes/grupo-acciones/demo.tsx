"use client";

import { CaretLeftIcon, CaretRightIcon, CopyIcon, DownloadSimpleIcon, PrinterIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { Button } from "@/components/ui/button";
import { GrupoAcciones } from "@/components/ui/grupo-acciones";

export function Demo() {
  return (
    <>
      <Variante titulo="Horizontal">
        <GrupoAcciones etiqueta="Navegar por meses">
          <Button variant="outline" size="icon" aria-label="Mes anterior">
            <CaretLeftIcon />
          </Button>
          <Button variant="outline">Hoy</Button>
          <Button variant="outline" size="icon" aria-label="Mes siguiente">
            <CaretRightIcon />
          </Button>
        </GrupoAcciones>
      </Variante>
      <Variante titulo="Vertical">
        <GrupoAcciones orientacion="vertical" etiqueta="Acciones del archivo">
          <Button variant="outline">
            <DownloadSimpleIcon data-icon="inline-start" /> Descargar
          </Button>
          <Button variant="outline">
            <PrinterIcon data-icon="inline-start" /> Imprimir
          </Button>
          <Button variant="outline">
            <CopyIcon data-icon="inline-start" /> Duplicar
          </Button>
        </GrupoAcciones>
      </Variante>
      <Variante titulo="Con una acción deshabilitada">
        <GrupoAcciones etiqueta="Historial">
          <Button variant="outline">Deshacer</Button>
          <Button variant="outline" disabled>
            Rehacer
          </Button>
        </GrupoAcciones>
      </Variante>
    </>
  );
}
