import { Variante } from "@/app/_docs/pagina-componente";
import { Timeline } from "@/components/datos/timeline";

export function Demo() {
  return (
    <>
      <Variante titulo="Historial, con el evento actual resaltado">
        <Timeline
          className="w-full"
          eventos={[
            { id: "c", titulo: "Pedido entregado", detalle: "Recibido por Ana Torres.", fecha: "15 Set, 10:32", tono: "ok", actual: true },
            { id: "b", titulo: "Entrega reprogramada", detalle: "No había nadie en la dirección.", fecha: "14 Set, 16:20", tono: "aviso" },
            { id: "a", titulo: "Pedido creado", fecha: "13 Set, 09:18" },
          ]}
        />
      </Variante>
      <Variante titulo="Cuando algo falla">
        <Timeline
          className="w-full"
          eventos={[
            { id: "b", titulo: "La importación falló", detalle: "El archivo tiene columnas sin nombre.", fecha: "15 Set, 11:02", tono: "error", actual: true },
            { id: "a", titulo: "Archivo recibido", fecha: "15 Set, 11:00" },
          ]}
        />
      </Variante>
    </>
  );
}
