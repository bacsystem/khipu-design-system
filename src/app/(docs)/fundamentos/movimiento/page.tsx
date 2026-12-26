import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { ACCION_SECUNDARIA } from "@/lib/estilos";
import { CURVA_SALIDA, DURACION } from "@/lib/movimiento";
import { cn } from "@/lib/utils";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `<button
  type="button"
  className="h-control px-4 transition-colors duration-(--duracion-rapida) ease-salida hover:bg-secondary motion-safe:active:scale-[0.98]"
>
  Guardar
</button>`;

export default function MovimientoPage() {
  return (
    <PaginaGuia slug="movimiento" seccion="Movimiento">
      <Variante titulo="Duraciones y curva">
        <ul className="grid gap-1 font-mono text-control text-foreground">
          {Object.entries(DURACION).map(([nombre, segundos]) => (
            <li key={nombre}>
              DURACION.{nombre} · {Math.round(segundos * 1000)} ms
            </li>
          ))}
          <li>CURVA_SALIDA · cubic-bezier({CURVA_SALIDA.join(", ")})</li>
        </ul>
        <p className="w-full text-control text-muted-foreground">
          En CSS son <code className="font-mono">--duracion-rapida</code>, <code className="font-mono">--duracion-media</code>, <code className="font-mono">--duracion-lenta</code> y <code className="font-mono">ease-salida</code>.
        </p>
      </Variante>
      <Variante titulo="Pruébalo">
        <button
          type="button"
          className={cn(ACCION_SECUNDARIA, "motion-safe:transition-transform motion-safe:duration-(--duracion-lenta) ease-salida motion-safe:hover:translate-x-4 motion-safe:focus-visible:translate-x-4")}
        >
          Pasa el cursor o enfoca
        </button>
      </Variante>
      <Variante titulo="Reducir movimiento">
        <p className="text-control text-muted-foreground">Si el sistema pide menos movimiento, las transiciones se anulan y Motion deja de desplazar y escalar. Toda animación propia va con motion-safe.</p>
      </Variante>
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
