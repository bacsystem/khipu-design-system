import { Pagina } from "@/components/nav/shell";
import { Galeria } from "./galeria";

/** La galería de una sola página, mientras cada componente gana la suya (#322 a #325). */
export default function GaleriaPage() {
  return (
    <Pagina>
      <h1 className="px-1 pt-1 text-titulo-pagina text-foreground">Galería</h1>
      <Galeria />
    </Pagina>
  );
}
