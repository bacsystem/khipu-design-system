"use client";

import { ArchiveIcon, TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { TablaDatos, type Columna } from "@/components/datos/tabla-datos";
import { toast } from "@/components/feedback/toast";
import { PillEstado } from "@/components/patrones/pill-estado";
import { ACCION_MASIVA, ACCION_MASIVA_PELIGRO } from "@/lib/estilos";

type Proyecto = { id: string; nombre: string; responsable: string; tareas: number; estado: "ok" | "aviso" };
const PROYECTOS: Proyecto[] = [
  { id: "1", nombre: "Sitio de Acme", responsable: "Ana Torres", tareas: 24, estado: "ok" },
  { id: "2", nombre: "Catálogo de productos", responsable: "Miguel Valencia", tareas: 8, estado: "aviso" },
  { id: "3", nombre: "Mudanza de oficina", responsable: "Rosa Quispe", tareas: 15, estado: "ok" },
];
const ESTADO = { ok: "Al día", aviso: "Atrasado" };

const COLUMNAS: Columna<Proyecto>[] = [
  { id: "nombre", titulo: "Proyecto", ordenable: true },
  { id: "responsable", titulo: "Responsable", ordenable: true },
  { id: "tareas", titulo: "Tareas", ordenable: true, alinear: "derecha", className: "font-mono" },
  { id: "estado", titulo: "Estado", render: (p) => <PillEstado tono={p.estado}>{ESTADO[p.estado]}</PillEstado> },
];

export function Demo() {
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [activo, setActivo] = useState<string>();
  return (
    <>
      <Variante titulo="Orden, selección, fila activa y totales">
        <div className="w-full min-w-0">
          <TablaDatos
            titulo="Proyectos"
            columnas={COLUMNAS}
            filas={PROYECTOS}
            clave={(p) => p.id}
            unidad="proyectos"
            ordenInicial={{ id: "nombre", dir: "asc" }}
            filaActiva={activo}
            onFila={(p) => setActivo(p.id)}
            pieEtiqueta="Total"
            pie={{ tareas: PROYECTOS.reduce((suma, p) => suma + p.tareas, 0) }}
            tarjetaMovil={(p) => (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-semibold">{p.nombre}</span>
                <span className="truncate text-muted-foreground">
                  {p.responsable} · {p.tareas} tareas · {ESTADO[p.estado]}
                </span>
              </div>
            )}
            seleccion={{
              seleccionados,
              onCambio: setSeleccionados,
              acciones: (
                <>
                  <button type="button" className={ACCION_MASIVA} onClick={() => toast.ok("Archivados", `${seleccionados.length} proyecto(s).`)}>
                    <ArchiveIcon className="size-4" />
                    Archivar
                  </button>
                  <button type="button" className={ACCION_MASIVA_PELIGRO} onClick={() => toast.error("No se pudo eliminar", "Requiere una confirmación.")}>
                    <TrashIcon className="size-4" />
                    Eliminar
                  </button>
                </>
              ),
            }}
          />
        </div>
      </Variante>
      <Variante titulo="Cargando">
        <div className="w-full min-w-0">
          <TablaDatos columnas={COLUMNAS} filas={[]} clave={(p) => p.id} unidad="proyectos" cargando />
        </div>
      </Variante>
      <Variante titulo="Vacía">
        <div className="w-full min-w-0">
          <TablaDatos columnas={COLUMNAS} filas={[]} clave={(p) => p.id} unidad="proyectos" vacio="Todavía no hay proyectos." />
        </div>
      </Variante>
    </>
  );
}
