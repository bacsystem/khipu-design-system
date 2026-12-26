"use client";

import { QuestionIcon } from "@phosphor-icons/react";
import { toast } from "@/components/feedback/toast";
import { MenuUsuario, type UsuarioMenu } from "@/components/nav/menu-usuario";

// La foto es una ilustración local; la segunda URL no existe, para ver la caída a las iniciales.
const CASOS: { titulo: string; usuario: UsuarioMenu }[] = [
  { titulo: "Con foto", usuario: { nombre: "Ana Torres", email: "ana@example.com", rol: "Administradora", foto: "/demo/foto-cuenta.svg" } },
  { titulo: "La foto no carga: iniciales", usuario: { nombre: "Miguel Valencia", email: "miguel@example.com", rol: "Editor", foto: "/demo/foto-que-no-existe.svg" } },
];

export function Cuentas() {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-2">
      {CASOS.map(({ titulo, usuario }) => (
        <div key={titulo} className="grid max-w-64 gap-1.5">
          <p className="text-etiqueta text-muted-foreground">{titulo}</p>
          <MenuUsuario usuario={usuario} acciones={[{ label: "Ayuda", icon: QuestionIcon, onClick: () => toast.info("Ayuda") }]} onCerrarSesion={() => void toast.info("Cerrar sesión")} />
        </div>
      ))}
    </div>
  );
}
