import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Acciones, Adornos, Deshabilitado, Seccion } from "@/app/(docs)/componentes/grupos-campos/demos";

const CODIGO = `import { GrupoCampos } from "khipu-design-system/formularios/grupo-campos";
import { GrupoEntrada } from "khipu-design-system/formularios/grupo-entrada";
import { Entrada } from "khipu-design-system/formularios/campo";

<GrupoCampos leyenda="Contacto">{campos}</GrupoCampos>
<GrupoEntrada prefijo="https://"><Entrada id="web" /></GrupoEntrada>`;

export default function GruposCamposPage() {
  return (
    <PaginaComponente slug="grupos-campos" modulo={["formularios/grupo-campos", "formularios/grupo-entrada"]} seccion={"Grupo de entrada (`formularios/grupo-entrada`)"} codigo={CODIGO}>
      <Variante titulo="Grupo de campos">
        <Seccion />
      </Variante>
      <Variante titulo="Prefijo y sufijo">
        <Adornos />
      </Variante>
      <Variante titulo="Con botón o select adosado, y error">
        <Acciones />
      </Variante>
      <Variante titulo="Deshabilitado">
        <Deshabilitado />
      </Variante>
    </PaginaComponente>
  );
}
