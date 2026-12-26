import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/tabla/demo";

const CODIGO = `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "khipu-design-system/ui/table";

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Producto</TableHead>
      <TableHead visibleDesde="sm">Categoría</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Escritorio</TableCell>
      <TableCell visibleDesde="sm">Muebles</TableCell>
    </TableRow>
  </TableBody>
</Table>`;

export default function TablaPage() {
  return (
    <PaginaComponente slug="tabla" modulo="ui/table" codigo={CODIGO} seccion="12. Tablas (`ui/table.tsx` + patrón de página)">
      <Demo />
    </PaginaComponente>
  );
}
