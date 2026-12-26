import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/tabla-listado/demo";

const CODIGO = `import { TablaListado } from "khipu-design-system/datos/tabla-listado";

<TablaListado
  titulo="Clientes"
  columnas={[
    { id: "nombre", titulo: "Nombre", ocultable: false },
    { id: "correo", titulo: "Correo" },
  ]}
  filas={clientes}
  clave={(c) => c.id}
  unidad="clientes"
  claveAlmacenamiento="mi-app:clientes:columnas"
  filaActiva={activo}
  onFila={(c) => setActivo(c.id)}
  pieEtiqueta="Total"
  pie={{ nombre: clientes.length }}
  tarjetaMovil={(c) => <p>{c.nombre}</p>}
/>`;

export default function TablaListadoPage() {
  return (
    <PaginaComponente slug="tabla-listado" modulo="datos/tabla-listado" codigo={CODIGO} seccion="12. Tablas (`ui/table.tsx` + patrón de página)">
      <Demo />
    </PaginaComponente>
  );
}
