import { UsersIcon } from "@phosphor-icons/react/dist/ssr";
import { CabeceraPagina, EnlaceVolver } from "@/components/patrones/cabecera-pagina";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";
import { Chip } from "@/components/patrones/pill-estado";
import { ACCION_SECUNDARIA } from "@/lib/estilos";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { DialogoDeMuestra } from "@/app/(docs)/componentes/cabeceras/demos";

const CODIGO = `import { UsersIcon } from "@phosphor-icons/react";
import { CabeceraPagina, EnlaceVolver } from "khipu-design-system/patrones/cabecera-pagina";
import { CabeceraSeccion } from "khipu-design-system/patrones/cabecera-seccion";

<CabeceraPagina volver={<EnlaceVolver href={rutas.equipos}>Equipos</EnlaceVolver>} titulo="Acme Studio" />
{/* La página ya tiene su h1: el título baja de nivel sin cambiar de aspecto. */}
<CabeceraPagina nivel={3} titulo="Proyectos del equipo" />
<CabeceraSeccion icon={UsersIcon} titulo="Miembros" subtitulo="8 personas" />`;

export default function CabecerasPage() {
  return (
    <PaginaComponente slug="cabeceras" modulo={["patrones/cabecera-pagina", "patrones/cabecera-seccion", "patrones/cabecera-dialogo"]} seccion="11. Tarjetas y secciones" codigo={CODIGO}>
      <Variante titulo="De página">
        <div className="w-full">
          <CabeceraPagina
            volver={<EnlaceVolver href="/">Introducción</EnlaceVolver>}
            nivel={3}
            titulo="Acme Studio"
            descripcion="Para una página sin título en la barra superior: volver, título, descripción y acciones."
            acciones={<button type="button" className={ACCION_SECUNDARIA}>Editar</button>}
          />
        </div>
      </Variante>
      <Variante titulo="De sección">
        <div className="w-full rounded-xl border border-border pb-3">
          <CabeceraSeccion icon={UsersIcon} nivel={3} titulo="Miembros" subtitulo="8 personas · 2 invitaciones pendientes" derecha={<Chip>Equipo</Chip>} />
        </div>
      </Variante>
      <Variante titulo="De diálogo">
        <DialogoDeMuestra />
      </Variante>
    </PaginaComponente>
  );
}
