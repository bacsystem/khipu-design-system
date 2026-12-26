import { FranjaCuentaRegresiva } from "@/components/patrones/franja-cuenta-regresiva";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { CuentaEnMarcha } from "./demos";

const CODIGO = `import { FranjaCuentaRegresiva } from "khipu-design-system/patrones/franja-cuenta-regresiva";

<FranjaCuentaRegresiva segundos={restantes} etiqueta="La reserva vence en:" tono="aviso" />`;

export default function CuentaRegresivaPage() {
  return (
    <PaginaComponente slug="cuenta-regresiva" modulo="patrones/franja-cuenta-regresiva" seccion="Aviso responsivo (`patrones/aviso-responsivo`, `patrones/franja-cuenta-regresiva`)" codigo={CODIGO}>
      <Variante titulo="Tonos">
        <div className="grid w-full max-w-md gap-3">
          <FranjaCuentaRegresiva segundos={65} etiqueta="Tu sesión se cerrará en:" />
          <FranjaCuentaRegresiva segundos={540} etiqueta="La reserva vence en:" tono="aviso" />
        </div>
      </Variante>
      <Variante titulo="En marcha">
        <CuentaEnMarcha />
      </Variante>
    </PaginaComponente>
  );
}
