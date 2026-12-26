"use client";

import { BellIcon, TrayIcon } from "@phosphor-icons/react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { IndicadorBadge } from "@/components/ui/indicador-badge";

export function Indicadores() {
  return (
    <div className="flex flex-wrap items-center gap-6 py-1">
      <IndicadorBadge cuenta={3} etiqueta={(n) => `${n} sin leer`}>
        <Button variant="outline" size="icon" aria-label="Notificaciones">
          <BellIcon />
        </Button>
      </IndicadorBadge>
      <IndicadorBadge cuenta={128} tono="info" etiqueta={(n) => `${n} mensajes en la bandeja`}>
        <Button variant="outline" size="icon" aria-label="Bandeja">
          <TrayIcon />
        </Button>
      </IndicadorBadge>
      <IndicadorBadge punto tono="aviso" etiqueta={() => "con avisos nuevos"}>
        <Button variant="outline" size="icon" aria-label="Avisos">
          <BellIcon />
        </Button>
      </IndicadorBadge>
      <IndicadorBadge punto="metido" etiqueta={() => "con mensajes sin leer"} atributosMarca={{ "data-demo": "metido" }}>
        <Button variant="outline" size="icon" aria-label="Mensajes">
          <BellIcon />
        </Button>
      </IndicadorBadge>
      <IndicadorBadge cuenta={5} tono="neutro" etiqueta={(n) => `${n} tareas asignadas`}>
        <Avatar nombre="Rosa Quispe" />
      </IndicadorBadge>
    </div>
  );
}
