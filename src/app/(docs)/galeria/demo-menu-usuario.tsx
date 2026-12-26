"use client";

import { MenuUsuario, type UsuarioMenu } from "@/components/nav/menu-usuario";

/** Foto de cuenta de la demo: una ilustración local (`public/demo`), no la de una persona real ni una URL de terceros. */
export const FOTO_DEMO = "/demo/foto-cuenta.svg";

/** Una URL local que no existe, para ver la caída a las iniciales cuando la foto no carga. */
const FOTO_ROTA = "/demo/foto-que-no-existe.svg";

const CASOS: { titulo: string; usuario: UsuarioMenu }[] = [
  { titulo: "Con foto", usuario: { nombre: "Ana Torres", email: "ana@acme.pe", rol: "Administradora", foto: FOTO_DEMO } },
  { titulo: "La foto no carga: iniciales", usuario: { nombre: "Miguel Valencia", email: "miguel@acme.pe", rol: "Contador", foto: FOTO_ROTA } },
];

/** `MenuUsuario` fuera del sidebar: la foto de la cuenta y su caída a las iniciales. */
export function DemoMenuUsuario() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {CASOS.map(({ titulo, usuario }) => (
        <div key={titulo} className="grid max-w-64 gap-1.5">
          <p className="text-etiqueta text-muted-foreground">{titulo}</p>
          <MenuUsuario usuario={usuario} mostrarApariencia={false} onCerrarSesion={() => undefined} />
        </div>
      ))}
    </div>
  );
}
