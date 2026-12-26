import { Skeleton, SkeletonMetricas, SkeletonTabla } from "@/components/feedback/skeleton";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { Skeleton, SkeletonMetricas, SkeletonTabla } from "khipu-design-system/feedback/skeleton";

<Skeleton className="h-3 w-1/2" />
<SkeletonMetricas columnas={3} />
<SkeletonTabla filas={4} columnas={3} />`;

export default function SkeletonPage() {
  return (
    <PaginaComponente slug="skeleton" modulo="feedback/skeleton" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Piezas sueltas">
        <div className="flex w-full max-w-sm items-center gap-3">
          <Skeleton className="size-control rounded-full" />
          <div className="grid flex-1 gap-1.5">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-2.5 w-3/4" />
          </div>
        </div>
      </Variante>
      <Variante titulo="Métricas">
        <div className="w-full">
          <SkeletonMetricas columnas={3} />
        </div>
      </Variante>
      <Variante titulo="Tabla">
        <div className="w-full">
          <SkeletonTabla filas={4} columnas={3} />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
