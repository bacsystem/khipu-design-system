import { TarjetaPaso } from "@/components/navegacion/pasos";
import { BOTON_PRIMARIO } from "@/lib/estilos";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { PasosConBotones } from "./demos";

const CODIGO = `import { Pasos, TarjetaPaso } from "khipu-design-system/navegacion/pasos";

<Pasos actual={1} pasos={[{ titulo: "Cuenta" }, { titulo: "Equipo" }, { titulo: "Listo" }]} />
<TarjetaPaso numero={2} total={3} titulo="Equipo">…</TarjetaPaso>`;

export default function PasosPage() {
  return (
    <PaginaComponente slug="pasos" modulo="navegacion/pasos" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Recorrido">
        <PasosConBotones />
      </Variante>
      <Variante titulo="Tarjeta de un paso">
        <div className="w-full">
          <TarjetaPaso numero={2} total={3} titulo="Invita a tu equipo" pie={<button type="button" className={BOTON_PRIMARIO}>Continuar</button>}>
            <p className="text-control text-muted-foreground">El contenido del paso, por ejemplo un formulario.</p>
          </TarjetaPaso>
        </div>
      </Variante>
    </PaginaComponente>
  );
}
