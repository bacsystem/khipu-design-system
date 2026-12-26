"use client";

import { ArrowRightIcon, PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { Button } from "@/components/ui/button";

export function Demo() {
  return (
    <>
      <Variante titulo="Variantes">
        <Button>Default</Button>
        <Button variant="suave">Suave</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </Variante>
      <Variante titulo="Tamaños e iconos">
        <Button size="sm">Pequeño</Button>
        <Button>
          <PlusIcon data-icon="inline-start" /> Nueva tarea
        </Button>
        <Button size="lg">
          Continuar <ArrowRightIcon data-icon="inline-end" />
        </Button>
        <Button variant="outline" size="icon" aria-label="Editar">
          <PencilSimpleIcon />
        </Button>
      </Variante>
      <Variante titulo="Deshabilitado y error">
        <Button disabled>Deshabilitado</Button>
        <Button variant="suave" disabled title="Exportar: próximamente">
          Exportar
        </Button>
        <Button variant="outline" aria-invalid="true">
          Con error
        </Button>
      </Variante>
    </>
  );
}
