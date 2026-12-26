import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";
import { Estados, Login, Registro } from "@/app/(docs)/componentes/contrasena/demos";

const CODIGO = `import { Contrasena } from "khipu-design-system/formularios/contrasena";

<Contrasena id="clave" valor={clave} onCambio={setClave} conFuerza autoComplete="new-password" />`;

export default function ContrasenaPage() {
  return (
    <PaginaComponente slug="contrasena" modulo="formularios/contrasena" seccion={"10. Formularios"} codigo={CODIGO}>
      <Variante titulo="Para iniciar sesión">
        <Login />
      </Variante>
      <Variante titulo="Para registrarse, con fuerza">
        <Registro />
      </Variante>
      <Variante titulo="Error y deshabilitado">
        <Estados />
      </Variante>
    </PaginaComponente>
  );
}
