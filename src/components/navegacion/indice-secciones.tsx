"use client";

import { type CSSProperties, type MouseEvent, useEffect, useId, useRef, useState } from "react";
import { FOCO_INTERIOR } from "@/lib/estilos";
import { esClickSimple, saltarASeccion, seguirSecciones } from "@/lib/navegacion";
import { cn } from "@/lib/utils";

/** `id`: el del elemento de la página al que lleva. `nivel` 2 lo sangra como subsección. */
export type SeccionIndice = { id: string; titulo: string; nivel?: 1 | 2 };

/**
 * Índice de las secciones de una página larga que marca la que se está leyendo (`aria-current="location"`). Elegir una desplaza hasta ella
 * (sin animar con «reducir movimiento»), le pasa el foco y deja su `#id` en la URL. Las secciones van en el orden en que están en la página,
 * que se desplaza entera (como dentro de `Shell`). Desde `md` queda pegado a `margenSuperior`; ponlo en su propia columna.
 */
export function IndiceSecciones({
  secciones,
  etiqueta = "En esta página",
  margenSuperior = 72,
  className,
}: {
  secciones: readonly SeccionIndice[];
  /** Título del índice y nombre de la navegación. Por defecto «En esta página». */
  etiqueta?: string;
  /** Píxeles que tapa la barra superior pegajosa, más un respiro. Por defecto 72 (`TopBar` mide 56). */
  margenSuperior?: number;
  className?: string;
}) {
  const idTitulo = useId();
  const [leida, setLeida] = useState<string | null>(null);
  const seguidor = useRef<ReturnType<typeof seguirSecciones> | null>(null);
  // Estado derivado: antes de medir, o si la leída ya no existe, la primera.
  const activa = secciones.some((s) => s.id === leida) ? leida : secciones[0]?.id;
  // Los ids juntos: un `secciones` escrito en línea es otro array en cada render y no debe volver a suscribir.
  const ids = secciones.map((s) => s.id).join("\n");

  useEffect(() => {
    const actual = seguirSecciones(ids.split("\n"), margenSuperior, setLeida);
    seguidor.current = actual;
    return () => actual.detener();
  }, [ids, margenSuperior]);

  function saltar(evento: MouseEvent<HTMLAnchorElement>, id: string) {
    const destino = esClickSimple(evento) ? document.getElementById(id) : null;
    // Sin destino, o con ⌘/Ctrl/Shift, el enlace hace lo de siempre.
    if (!destino) return;
    evento.preventDefault();
    seguidor.current?.elegir(id);
    saltarASeccion(destino, margenSuperior);
    window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  }

  // El tope de alto va por variable y solo desde `md`, con su scroll: debajo, el índice va en el flujo y una lista alta no debe desbordar.
  const estilo: CSSProperties & { "--indice-margen": string } = { top: margenSuperior, "--indice-margen": `${margenSuperior}px` };

  return (
    <nav data-slot="indice-secciones" aria-labelledby={idTitulo} className={cn("md:sticky md:max-h-[calc(100dvh-var(--indice-margen))] md:self-start md:overflow-y-auto", className)} style={estilo}>
      <p id={idTitulo} className="px-3 pb-1 text-etiqueta font-medium text-muted-foreground">
        {etiqueta}
      </p>
      <ul className="grid gap-0.5 p-0.5">
        {secciones.map((seccion) => (
          <li key={seccion.id}>
            <a
              href={`#${encodeURIComponent(seccion.id)}`}
              aria-current={seccion.id === activa ? "location" : undefined}
              onClick={(e) => saltar(e, seccion.id)}
              className={cn(
                "flex min-h-control items-center rounded-lg px-3 py-1 text-control break-words transition-colors duration-(--duracion-rapida) ease-salida",
                FOCO_INTERIOR,
                seccion.nivel === 2 && "pl-6",
                seccion.id === activa ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              {seccion.titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
