"use client";

import { DotsThreeIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function Demo() {
  return (
    <>
      <Variante titulo="Con cabecera, acción y pie">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Proyecto Acme</CardTitle>
            <CardDescription>Actualizado hace 2 horas</CardDescription>
            <CardAction>
              <Button variant="ghost" size="icon" aria-label="Más acciones del proyecto" onClick={() => toast.info("Más acciones")}>
                <DotsThreeIcon weight="bold" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>12 tareas abiertas y 3 pendientes de revisión.</CardContent>
          <CardFooter>
            <Button variant="outline" onClick={() => toast.info("Proyecto abierto")}>
              Abrir
            </Button>
          </CardFooter>
        </Card>
      </Variante>
      <Variante titulo="Compacta">
        <Card size="sm" className="w-full max-w-xs">
          <CardHeader>
            <CardTitle>Equipo de diseño</CardTitle>
          </CardHeader>
          <CardContent>5 personas</CardContent>
        </Card>
      </Variante>
    </>
  );
}
