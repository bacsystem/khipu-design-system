import { IndiceSecciones, type SeccionIndice } from "@/components/navegacion/indice-secciones";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const SECCIONES: (SeccionIndice & { texto: string })[] = [
  { id: "seccion-datos", titulo: "Datos generales", texto: "Nombre, descripción y fechas del proyecto." },
  { id: "seccion-equipo", titulo: "Equipo", texto: "Quién participa y con qué papel." },
  { id: "seccion-tareas", titulo: "Tareas", texto: "Lo pendiente y lo hecho." },
  { id: "seccion-archivos", titulo: "Archivos adjuntos", nivel: 2, texto: "Los documentos que acompañan a las tareas." },
  { id: "seccion-historial", titulo: "Historial", texto: "Los cambios en orden." },
];

const CODIGO = `import { IndiceSecciones } from "khipu-design-system/navegacion/indice-secciones";

<IndiceSecciones
  secciones={[{ id: "datos", titulo: "Datos generales" }, { id: "equipo", titulo: "Equipo", nivel: 2 }]}
/>`;

export default function IndiceSeccionesPage() {
  return (
    <PaginaComponente slug="indice-secciones" modulo="navegacion/indice-secciones" seccion="Índice de secciones (`navegacion/indice-secciones`)" codigo={CODIGO}>
      <Variante titulo="Página larga">
        <div className="grid w-full gap-4 md:grid-cols-[12rem_minmax(0,1fr)]">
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
      </Variante>
    </PaginaComponente>
  );
}
