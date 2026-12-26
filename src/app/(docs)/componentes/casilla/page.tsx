import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Grupo, GrupoDeshabilitado, Suelta } from "@/app/(docs)/componentes/casilla/demos";

const CODIGO = `import { Casilla } from "khipu-design-system/formularios/casilla";
import { GrupoCasillas } from "khipu-design-system/formularios/grupo-casillas";

<Casilla id="resumen" etiqueta="Enviarme un resumen" defaultChecked />
<GrupoCasillas leyenda="Permisos" seleccionarTodos opciones={opciones} valor={valor} onCambio={setValor} />`;

export default function CasillaPage() {
  return (
    <PaginaComponente slug="casilla" modulo={["formularios/casilla", "formularios/grupo-casillas"]} seccion={"Grupos (`formularios/grupo-casillas`, `formularios/grupo-campos`)"} codigo={CODIGO}>
      <Variante titulo="Casilla">
        <Suelta />
      </Variante>
      <Variante titulo="Grupo de casillas">
        <Grupo />
      </Variante>
      <Variante titulo="Grupo deshabilitado">
        <GrupoDeshabilitado />
      </Variante>
    </PaginaComponente>
  );
}
