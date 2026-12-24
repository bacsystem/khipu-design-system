import { ListDashesIcon } from "@phosphor-icons/react/dist/ssr";
import { IndiceSecciones, type SeccionIndice } from "@/components/navegacion/indice-secciones";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";

const SECCIONES: (SeccionIndice & { texto: string })[] = [
  { id: "indice-datos", titulo: "Datos generales", texto: "Tipo de documento, serie, número y fecha de emisión." },
  { id: "indice-receptor", titulo: "Receptor", texto: "ACME PERÚ S.A.C., RUC 20123456789, y su dirección fiscal." },
  { id: "indice-items", titulo: "Ítems", texto: "Descripción, cantidad, precio unitario e impuestos de cada línea." },
  { id: "indice-totales", titulo: "Totales y detracción", nivel: 2, texto: "Gravado, IGV, total y la cuenta de detracción si corresponde." },
  { id: "indice-envio", titulo: "Envío y constancia", texto: "Estado del envío y constancia de recepción." },
];

/** Galería: índice lateral de un detalle largo; marca la sección que se lee mientras la página se desplaza. */
export function DemoIndice({ className, style }: { className: string; style: React.CSSProperties }) {
  return (
    <section className={className} style={style}>
      <CabeceraSeccion icon={ListDashesIcon} titulo="Índice de secciones" subtitulo="indice-secciones · marca la sección que se lee" conBorde={false} className="px-0 py-0" />
      <div className="grid gap-4 md:grid-cols-[12rem_minmax(0,1fr)]">
        <IndiceSecciones secciones={SECCIONES} />
        <div className="grid min-w-0 gap-3">
          {SECCIONES.map((seccion) => (
            <div key={seccion.id} id={seccion.id} className="min-h-72 rounded-xl border border-border p-4">
              <h3 className="text-titulo text-foreground">{seccion.titulo}</h3>
              <p className="mt-1 text-control text-muted-foreground">{seccion.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
