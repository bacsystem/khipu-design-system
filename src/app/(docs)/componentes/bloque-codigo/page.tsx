import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { PaginaComponente, Variante } from "@/app/_docs/pagina-componente";

const PETICION = `curl -X POST https://api.example.com/v1/tareas \\\n  -H "Authorization: Bearer TU_LLAVE" \\\n  -d '{ "titulo": "Revisar el diseño" }'`;
const RESPUESTA = `{\n  "id": 137,\n  "titulo": "Revisar el diseño",\n  "hecha": false\n}`;

const CODIGO = `import { BloqueCodigo } from "khipu-design-system/patrones/bloque-codigo";

<BloqueCodigo metodo="GET" url="https://api.example.com/v1/tareas" codigo={ejemplo} />`;

export default function BloqueCodigoPage() {
  return (
    <PaginaComponente slug="bloque-codigo" modulo="patrones/bloque-codigo" seccion="16. Código y datos técnicos" codigo={CODIGO}>
      <Variante titulo="Petición, sobre fondo oscuro">
        <div className="w-full">
          <BloqueCodigo metodo="POST" url="https://api.example.com/v1/tareas" codigo={PETICION} pie="Reemplaza TU_LLAVE por una llave activa." />
        </div>
      </Variante>
      <Variante titulo="Respuesta, sobre fondo claro">
        <div className="w-full">
          <BloqueCodigo tono="claro" codigo={RESPUESTA} />
        </div>
      </Variante>
    </PaginaComponente>
  );
}
