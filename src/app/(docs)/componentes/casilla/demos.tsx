"use client";

import { useState } from "react";
import { Casilla } from "@/components/formularios/casilla";
import { GrupoCasillas } from "@/components/formularios/grupo-casillas";

export function Suelta() {
  return (
    <div className="grid gap-3">
      <Casilla id="d-casilla" etiqueta="Enviarme un resumen" descripcion="Los lunes, por correo" defaultChecked />
      <Casilla id="d-casilla-media" etiqueta="Selección parcial" indeterminado />
      <Casilla id="d-casilla-error" etiqueta="Acepto las condiciones" invalido />
      <Casilla id="d-casilla-off" etiqueta="Deshabilitada" disabled />
    </div>
  );
}

export function GrupoDeshabilitado() {
  return <GrupoCasillas leyenda="Integraciones" defaultValor={["calendario"]} disabled opciones={[{ valor: "calendario", etiqueta: "Calendario" }, { valor: "correo", etiqueta: "Correo" }]} />;
}

export function Grupo() {
  const [permisos, setPermisos] = useState<string[]>(["ver"]);
  return (
    <GrupoCasillas
      leyenda="Permisos"
      nombre="permisos"
      seleccionarTodos
      valor={permisos}
      onCambio={setPermisos}
      error={permisos.length === 0 ? "Elige al menos un permiso." : undefined}
      opciones={[
        { valor: "ver", etiqueta: "Ver tareas" },
        { valor: "editar", etiqueta: "Editar tareas", descripcion: "Cambiar título, fecha y estado" },
        { valor: "borrar", etiqueta: "Borrar tareas" },
      ]}
    />
  );
}
