"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import type { IconoComponente } from "@/lib/iconos";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { FOCO_INTERIOR, OPCION_FORZADA } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export type ComandoPaleta = {
  id: string;
  label: string;
  /** Texto secundario (ruta, atajo, categoría). */
  detalle?: string;
  grupo?: string;
  icon?: IconoComponente;
  /** Navega a `href` o ejecuta `onSelect`. */
  href?: string;
  onSelect?: () => void;
  /** Palabras extra para la búsqueda. */
  claves?: string[];
};

function normalizar(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Paleta de comandos (⌘K / Ctrl+K): búsqueda difusa simple por etiqueta, detalle y claves, navegación con flechas y Enter.
 * Es un combobox (`Autocomplete` de base-ui en línea): el foco no sale del buscador y `aria-activedescendant` dice qué opción está activa.
 * Monta `<Paleta comandos={…} />` una vez en el layout; se abre con el atajo o con `open`/`onOpenChange` desde el buscador de la top bar.
 */
export function Paleta({
  comandos,
  open,
  onOpenChange,
  placeholder = "Buscar o ejecutar…",
  etiqueta = "Paleta de comandos",
  textoSinResultados = "Sin resultados para «{busqueda}»",
}: {
  comandos: ComandoPaleta[];
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  placeholder?: string;
  /** Nombre del diálogo para el lector de pantalla. */
  etiqueta?: string;
  /** Se muestra cuando nada coincide; `{busqueda}` se sustituye por lo escrito. */
  textoSinResultados?: string;
}) {
  const router = useRouter();
  const [interno, setInterno] = useState(false);
  const abierto = open ?? interno;
  const setAbierto = onOpenChange ?? setInterno;
  const [q, setQ] = useState("");
  const buscador = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function atajo(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAbierto(!abierto);
      }
    }
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, [abierto, setAbierto]);

  const filtrados = useMemo(() => {
    const n = normalizar(q.trim());
    if (!n) return comandos;
    return comandos.filter((c) => normalizar([c.label, c.detalle ?? "", c.grupo ?? "", ...(c.claves ?? [])].join(" ")).includes(n));
  }, [comandos, q]);

  function ejecutar(c: ComandoPaleta) {
    setAbierto(false);
    setQ("");
    if (c.href) router.push(c.href);
    c.onSelect?.();
  }

  // Los comandos seguidos del mismo grupo van juntos, con su nombre.
  const tramos: { grupo?: string; items: ComandoPaleta[] }[] = [];
  for (const c of filtrados) {
    const ultimo = tramos.at(-1);
    if (ultimo && ultimo.grupo === c.grupo) ultimo.items.push(c);
    else tramos.push({ grupo: c.grupo, items: [c] });
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogContent
        className="mt-[12vh] gap-0 self-start overflow-hidden p-0 sm:max-w-lg"
        showCloseButton={false}
        // Pulsar un rótulo o un hueco enfoca la lista o el diálogo, y lo que se escriba se perdería: el foco vuelve al buscador al soltar, salvo
        // que se haya seleccionado texto (enfocar el buscador borraría la selección), y entonces vuelve con la primera tecla. No se anula el
        // `mousedown`, para no romper la selección ni el arrastre de la barra de desplazamiento. Por eso la paleta no puede tener otro control con
        // foco propio: se lo quitaría.
        onMouseUp={() => {
          if (window.getSelection()?.isCollapsed !== false) buscador.current?.focus();
        }}
        onKeyDown={(e) => {
          // Con Control o ⌘ no: son para copiar lo seleccionado. Enfocado durante la tecla, el carácter ya entra en el buscador.
          if (e.target !== buscador.current && !e.ctrlKey && !e.metaKey && !["Control", "Meta", "Shift", "Alt"].includes(e.key)) buscador.current?.focus();
        }}
      >
        <DialogTitle className="sr-only">{etiqueta}</DialogTitle>
        <Autocomplete.Root
          inline
          open={abierto}
          onOpenChange={setAbierto}
          value={q}
          // Al elegir, la primitiva escribiría el comando en el buscador: aquí se ejecuta, no se completa.
          onValueChange={(v, detalles) => {
            if (detalles.reason !== "item-press") setQ(v);
          }}
          items={tramos}
          filteredItems={tramos}
          autoHighlight="always"
          keepHighlight
          loopFocus={false}
          itemToStringValue={(c: ComandoPaleta) => c.label}
        >
          <div className="flex items-center gap-2 border-b border-border/60 px-3">
            <MagnifyingGlassIcon weight="bold" className="size-4 shrink-0 text-muted-foreground/70" />
            <Autocomplete.Input
              ref={buscador}
              autoFocus
              placeholder={placeholder}
              aria-label={placeholder}
              className={cn("h-11 w-full rounded-md bg-transparent px-2 text-campo md:text-control text-foreground placeholder:text-muted-foreground/70", FOCO_INTERIOR)}
            />
            <Kbd className="bg-muted shadow-none">Esc</Kbd>
          </div>
          {/* Siempre montada, para que el lector anuncie el texto cuando aparece. */}
          <Autocomplete.Status>
            {filtrados.length === 0 ? <p className="px-3 py-6 text-center text-control text-muted-foreground">{textoSinResultados.replace("{busqueda}", () => q)}</p> : null}
          </Autocomplete.Status>
          {/* `scroll-pt-9`: al subir con las flechas, la activa no queda pegada arriba y se ve el rótulo de su grupo. */}
          <Autocomplete.List aria-label={etiqueta} className="max-h-80 scroll-pt-9 overflow-y-auto p-1 empty:p-0">
            {(tramo: (typeof tramos)[number]) => (
              <Autocomplete.Group key={tramo.items[0].id} items={tramo.items} role={tramo.grupo ? "group" : "presentation"}>
                {tramo.grupo ? <Autocomplete.GroupLabel className="px-2 pt-2 pb-1 text-etiqueta font-medium text-muted-foreground">{tramo.grupo}</Autocomplete.GroupLabel> : null}
                <Autocomplete.Collection>{opcion}</Autocomplete.Collection>
              </Autocomplete.Group>
            )}
          </Autocomplete.List>
        </Autocomplete.Root>
      </DialogContent>
    </Dialog>
  );

  function opcion(c: ComandoPaleta) {
    const Icono = c.icon;
    return (
      <Autocomplete.Item
        key={c.id}
        value={c}
        onClick={() => ejecutar(c)}
        // La primitiva no marca `aria-selected` sin selección; el patrón combobox lo pide en la opción activa.
        render={(props, estado) => <div {...props} aria-selected={estado.highlighted} />}
        className={cn(
          OPCION_FORZADA,
          "group/opcion flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-control font-medium text-foreground select-none data-highlighted:bg-accent/70 data-highlighted:text-accent-foreground",
        )}
      >
        {Icono ? <Icono className="size-3.5 shrink-0 text-muted-foreground group-data-highlighted/opcion:text-accent-foreground" /> : null}
        <span className="min-w-0 flex-1 truncate">{c.label}</span>
        {c.detalle ? <span className="shrink-0 font-mono text-etiqueta text-muted-foreground">{c.detalle}</span> : null}
      </Autocomplete.Item>
    );
  }
}
