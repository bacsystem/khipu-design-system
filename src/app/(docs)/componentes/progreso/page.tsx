import { ProgresoCircular, ProgresoLineal } from "@/components/feedback/progreso";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { ProgresoCircular, ProgresoLineal } from "khipu-design-system/feedback/progreso";

<ProgresoLineal etiqueta="Subiendo foto.png…" valor={64} />
{/* Sin valor: indeterminado */}
<ProgresoLineal nombreAccesible="Importando contactos" />
<ProgresoCircular valor={72} tamano="sm" />`;

export default function ProgresoPage() {
  return (
    <PaginaComponente slug="progreso" modulo="feedback/progreso" seccion="20. Kit reutilizable" codigo={CODIGO}>
      <Variante titulo="Lineal">
        <div className="grid w-full max-w-md gap-3">
          <ProgresoLineal etiqueta="Subiendo foto.png…" valor={64} />
          <ProgresoLineal etiqueta="Tareas completadas" tono="success" valor={40} textoAccesible="12 de 30 tareas" />
          <ProgresoLineal etiqueta="Espacio usado" tono="warning" valor={90} />
          <ProgresoLineal etiqueta="Importando contactos…" />
        </div>
      </Variante>
      <Variante titulo="Circular">
        <ProgresoCircular valor={72} tamano="sm" />
        <ProgresoCircular valor={40} tono="destructive" />
        <ProgresoCircular tamano="lg" contenido={null} />
      </Variante>
    </PaginaComponente>
  );
}
