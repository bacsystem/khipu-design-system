import { Variante } from "@/app/_docs/pagina-componente";
import { Separator } from "@/components/ui/separator";

export function Demo() {
  return (
    <>
      <Variante titulo="Horizontal">
        <div className="grid w-full gap-2 text-control text-muted-foreground">
          <span>Datos del perfil</span>
          <Separator />
          <span>Preferencias</span>
        </div>
      </Variante>
      <Variante titulo="Vertical (necesita una altura)">
        <div className="flex items-center gap-3 text-control text-muted-foreground">
          <span>Inicio</span>
          <Separator orientacion="vertical" className="h-4" />
          <span>Clientes</span>
          <Separator orientacion="vertical" className="h-4" />
          <span>Productos</span>
        </div>
      </Variante>
    </>
  );
}
