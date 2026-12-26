"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { Avatar } from "@/components/ui/avatar";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { FOCO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export function Demo() {
  return (
    <>
      <Variante titulo="Sobre un enlace: aparece con el puntero o con el foco">
        <HoverCard>
          <HoverCardTrigger>
            <a href="#ana-torres" className={cn("rounded-sm text-control font-medium text-foreground underline underline-offset-4", FOCO)}>
              Ana Torres
            </a>
          </HoverCardTrigger>
          <HoverCardContent>
            <div className="flex items-center gap-2.5">
              <Avatar nombre="Ana Torres" tono="primary" />
              <div className="min-w-0">
                <p className="text-control font-medium text-foreground">Ana Torres</p>
                <p className="font-mono text-etiqueta text-muted-foreground">ana@acme.example</p>
              </div>
            </div>
            <p className="mt-2 text-control text-muted-foreground">Administradora del proyecto Acme.</p>
          </HoverCardContent>
        </HoverCard>
      </Variante>
      <Variante titulo="Debajo y sin espera">
        <HoverCard>
          <HoverCardTrigger delay={0} closeDelay={0}>
            <a href="#acme" className={cn("rounded-sm text-control font-medium text-foreground underline underline-offset-4", FOCO)}>
              Acme
            </a>
          </HoverCardTrigger>
          <HoverCardContent side="bottom">
            <p className="text-control text-muted-foreground">18 pedidos este año.</p>
          </HoverCardContent>
        </HoverCard>
      </Variante>
    </>
  );
}
