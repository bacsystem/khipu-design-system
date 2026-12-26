import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { AvisoDescartable, AvisoObligatorio } from "./demos";

const CODIGO = `import { BellIcon } from "@phosphor-icons/react";
import { AvisoResponsivo, CabeceraAviso, PieAviso } from "khipu-design-system/patrones/aviso-responsivo";

<AvisoResponsivo open={abierto} onOpenChange={setAbierto}>
  <CabeceraAviso icon={BellIcon} titulo="Activa las notificaciones" />
  <PieAviso>
    <button type="button" onClick={() => setAbierto(false)}>Entendido</button>
  </PieAviso>
</AvisoResponsivo>`;

export default function AvisoResponsivoPage() {
  return (
    <PaginaComponente slug="aviso-responsivo" modulo="patrones/aviso-responsivo" seccion="Aviso responsivo (`patrones/aviso-responsivo`, `patrones/franja-cuenta-regresiva`)" codigo={CODIGO}>
      <Variante titulo="Descartable">
        <AvisoDescartable />
      </Variante>
      <Variante titulo="No descartable">
        <AvisoObligatorio />
      </Variante>
    </PaginaComponente>
  );
}
