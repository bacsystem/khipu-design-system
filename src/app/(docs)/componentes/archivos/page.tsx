import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Basica, Estados } from "@/app/(docs)/componentes/archivos/demos";

const CODIGO = `<ZonaArchivos id="imagen" archivo={archivo} onCambio={setArchivo} accept=".png,.jpg" />`;

export default function ArchivosPage() {
  return (
    <PaginaComponente slug="archivos" modulo="formularios/zona-archivos" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Soltar o elegir">
        <Basica />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
