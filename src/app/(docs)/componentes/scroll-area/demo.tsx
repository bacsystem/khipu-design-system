import { Variante } from "@/app/_docs/pagina-componente";
import { ScrollArea } from "@/components/ui/scroll-area";

const TAREAS = ["Revisar el diseño", "Responder a Acme", "Preparar la reunión", "Actualizar el catálogo", "Ordenar los archivos", "Llamar al cliente", "Publicar las notas", "Cerrar la semana"];
const ETIQUETAS = ["Diseño", "Clientes", "Productos", "Soporte", "Ventas", "Marketing", "Operaciones", "Finanzas", "Personas"];

export function Demo() {
  return (
    <>
      <Variante titulo="Vertical">
        <ScrollArea alto="140px" className="w-full rounded-lg border border-border/60 bg-muted/40">
          <ul className="grid gap-0.5 p-2">
            {TAREAS.map((tarea) => (
              <li key={tarea} className="rounded-md px-2 py-1.5 text-control text-muted-foreground">
                {tarea}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Variante>
      <Variante titulo="Horizontal">
        <ScrollArea alto="52px" orientacion="horizontal" className="w-full max-w-xs rounded-lg border border-border/60">
          <ul className="flex w-max gap-2 p-2">
            {ETIQUETAS.map((etiqueta) => (
              <li key={etiqueta} className="rounded-md bg-secondary px-2.5 py-1 text-control whitespace-nowrap text-foreground">
                {etiqueta}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Variante>
      <Variante titulo="En las dos direcciones">
        <ScrollArea alto="140px" orientacion="ambas" className="w-full max-w-xs rounded-lg border border-border/60">
          <ul className="grid w-max gap-1 p-2">
            {TAREAS.map((tarea) => (
              <li key={tarea} className="text-control whitespace-nowrap text-muted-foreground">
                {tarea}: asignada al equipo de operaciones de Acme, con entrega prevista para el viernes
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Variante>
    </>
  );
}
