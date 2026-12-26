import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Cuentas } from "./demos";

const CODIGO = `import { QuestionIcon } from "@phosphor-icons/react";
import { MenuUsuario } from "khipu-design-system/nav/menu-usuario";

<MenuUsuario
  usuario={{ nombre: "Ana Torres", email: "ana@example.com", rol: "Administradora" }}
  acciones={[{ label: "Ayuda", icon: QuestionIcon, onClick: abrirAyuda }]}
  onCerrarSesion={cerrarSesion}
/>`;

export default function MenuUsuarioPage() {
  return (
    <PaginaComponente slug="menu-usuario" modulo="nav/menu-usuario" seccion="7. Menú de usuario (`nav/menu-usuario.tsx` + `ui/menu.tsx`)" codigo={CODIGO}>
      <Variante titulo="Con foto y con iniciales">
        <Cuentas />
      </Variante>
    </PaginaComponente>
  );
}
