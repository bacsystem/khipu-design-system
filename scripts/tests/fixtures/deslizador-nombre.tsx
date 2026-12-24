// Lo comprueba `npm run typecheck`: un `Deslizador` sin ninguna vía para tener nombre no compila (#236).
import { Deslizador } from "@/components/formularios/deslizador";

const nada = () => {};

export const conEtiqueta = <Deslizador etiqueta="Monto" valor={1} onCambio={nada} />;
export const conCampo = <Deslizador id="monto" valor={1} onCambio={nada} />;
// @ts-expect-error: ni `etiqueta` ni `id`.
export const sinNombre = <Deslizador valor={1} onCambio={nada} />;
