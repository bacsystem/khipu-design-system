"use client";

import { CaretLeftIcon, CaretRightIcon, CopyIcon, DownloadSimpleIcon, FloppyDiskIcon, PaperPlaneTiltIcon, PrinterIcon, StackIcon } from "@phosphor-icons/react";
import type { CSSProperties } from "react";
import { toast } from "@/components/feedback/toast";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";
import { BotonDividido } from "@/components/ui/boton-dividido";
import { Button } from "@/components/ui/button";
import { GrupoAcciones } from "@/components/ui/grupo-acciones";
import { MenuItem } from "@/components/ui/menu";

export function DemoAcciones({ className, style }: { className?: string; style?: CSSProperties }) {
  const emitir = (
    <>
      <MenuItem onClick={() => toast.ok("Emitido y enviado")}>
        <PaperPlaneTiltIcon /> Emitir y enviar
      </MenuItem>
      <MenuItem onClick={() => toast.info("Borrador guardado")}>
        <FloppyDiskIcon /> Guardar borrador
      </MenuItem>
    </>
  );
  return (
    <section className={className} style={style}>
      <CabeceraSeccion icon={StackIcon} titulo="Acciones agrupadas" subtitulo="grupo de acciones · botón dividido" conBorde={false} className="px-0 py-0" />
      <div className="flex flex-wrap items-start gap-3">
        <BotonDividido menu={emitir} etiqueta="Emitir documento" onClick={() => toast.ok("Emitido")}>
          Emitir
        </BotonDividido>
        <BotonDividido variant="outline" menu={emitir} etiquetaMas="Más formas de emitir" onClick={() => toast.ok("Emitido")}>
          Emitir
        </BotonDividido>
        <BotonDividido variant="suave" menu={emitir} disabled>
          Emitir
        </BotonDividido>
        <GrupoAcciones etiqueta="Navegar por meses">
          <Button variant="outline" size="icon" aria-label="Mes anterior">
            <CaretLeftIcon />
          </Button>
          <Button variant="outline">Hoy</Button>
          <Button variant="outline" size="icon" aria-label="Mes siguiente">
            <CaretRightIcon />
          </Button>
        </GrupoAcciones>
        <GrupoAcciones orientacion="vertical" etiqueta="Acciones del documento">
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
      </div>
    </section>
  );
}
