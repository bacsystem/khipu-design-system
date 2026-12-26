import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/card/demo";

const CODIGO = `import { Card, CardContent, CardHeader, CardTitle } from "khipu-design-system/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Proyecto Acme</CardTitle>
  </CardHeader>
  <CardContent>12 tareas abiertas.</CardContent>
</Card>`;

export default function CardPage() {
  return (
    <PaginaComponente slug="card" modulo="ui/card" codigo={CODIGO} seccion="11. Tarjetas y secciones">
      <Demo />
    </PaginaComponente>
  );
}
