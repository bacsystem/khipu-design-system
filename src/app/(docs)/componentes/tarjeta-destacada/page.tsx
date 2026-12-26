import { BellIcon, FileTextIcon, RocketLaunchIcon, ShieldCheckIcon, SparkleIcon } from "@phosphor-icons/react/dist/ssr";
import { TarjetaDestacada } from "@/components/patrones/tarjeta-destacada";
import { Button } from "@/components/ui/button";
import { BOTON_SECUNDARIO } from "@/lib/estilos";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { SparkleIcon } from "@phosphor-icons/react";
import { TarjetaDestacada } from "khipu-design-system/patrones/tarjeta-destacada";
import { Button } from "khipu-design-system/ui/button";

<TarjetaDestacada tono="info" icono={<SparkleIcon />} titulo="Novedad" descripcion="Ya puedes invitar a tu equipo." accion={<Button variant="suave">Ver</Button>} />`;

export default function TarjetaDestacadaPage() {
  return (
    <PaginaComponente slug="tarjeta-destacada" modulo="patrones/tarjeta-destacada" seccion="11. Tarjetas y secciones" codigo={CODIGO}>
      <Variante titulo="Tonos">
        <div className="grid w-full gap-3 md:grid-cols-2">
          <TarjetaDestacada tono="neutro" icono={<FileTextIcon />} titulo="Tu primer proyecto" descripcion="Créalo a partir de una plantilla." accion={<Button variant="suave">Crear</Button>} />
          <TarjetaDestacada tono="info" icono={<SparkleIcon />} titulo="Novedad: tableros" descripcion="Organiza tus tareas en columnas." accion={<Button variant="suave">Ver más</Button>} />
          <TarjetaDestacada tono="ok" icono={<ShieldCheckIcon />} titulo="Cuenta verificada" descripcion="Tu correo y tu teléfono están confirmados." />
          <TarjetaDestacada tono="aviso" icono={<BellIcon />} titulo="Prueba por terminar" descripcion="Elige un plan para no perder el acceso." accion={<button type="button" className={BOTON_SECUNDARIO}>Ver planes</button>} />
          <TarjetaDestacada tono="invertido" className="md:col-span-2" icono={<RocketLaunchIcon />} titulo="Publica tu sitio" descripcion="Cuando esté listo, actívalo desde los ajustes." accion={<button type="button" className={BOTON_SECUNDARIO}>Publicar</button>} />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
