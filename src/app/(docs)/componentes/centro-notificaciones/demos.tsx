"use client";

import { useState } from "react";
import { CentroNotificaciones, type Notificacion } from "@/components/nav/centro-notificaciones";

/** Instante de hace `minutos` minutos, en ISO: las fechas de la muestra siempre son recientes. */
const hace = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();

const iniciales = (): Notificacion[] => [
  { id: "1", titulo: "Tarea completada", descripcion: "Revisar el diseño.", fecha: hace(5), tono: "ok", categoria: "tareas", leida: false },
  { id: "2", titulo: "Ana te mencionó", descripcion: "En el proyecto Alfa.", fecha: hace(42), tono: "aviso", categoria: "menciones", leida: false },
  { id: "3", titulo: "Invitación aceptada", fecha: hace(60 * 26), categoria: "tareas", leida: true },
];

/** El estado de lectura lo lleva la aplicación: el kit solo pinta y avisa. */
export function Campana({ vacio = false, mostrarCuenta = false }: { vacio?: boolean; mostrarCuenta?: boolean }) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>(() => (vacio ? [] : iniciales()));
  return (
    <CentroNotificaciones
      mostrarCuenta={mostrarCuenta}
      notificaciones={notificaciones}
      categorias={vacio ? undefined : [{ id: "tareas", etiqueta: "Tareas" }, { id: "menciones", etiqueta: "Menciones" }]}
      onLeer={(id) => setNotificaciones((l) => l.map((n) => (n.id === id ? { ...n, leida: true } : n)))}
      onLeerTodas={() => setNotificaciones((l) => l.map((n) => ({ ...n, leida: true })))}
      verTodas={{ href: "/ejemplos/series", etiqueta: "Ver historial completo" }}
    />
  );
}
