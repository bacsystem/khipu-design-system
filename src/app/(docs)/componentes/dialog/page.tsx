import { PaginaComponente } from "@/app/_docs/pagina-componente";
import { Demo } from "@/app/(docs)/componentes/dialog/demo";

const CODIGO = `import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "khipu-design-system/ui/dialog";

<Dialog>
  <DialogTrigger render={<button type="button" />}>Nuevo proyecto</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Nuevo proyecto</DialogTitle>
    </DialogHeader>
  </DialogContent>
</Dialog>`;

export default function DialogPage() {
  return (
    <PaginaComponente slug="dialog" modulo="ui/dialog" codigo={CODIGO} seccion="15. Diálogos (`ui/dialog.tsx`, base-ui)">
      <Demo />
    </PaginaComponente>
  );
}
