"use client";

import {
  AppWindowIcon,
  BellIcon,
  CalendarBlankIcon,
  CompassIcon,
  CursorClickIcon,
  CursorTextIcon,
  MagnifyingGlassIcon,
  PaletteIcon,
  ReceiptIcon,
  RocketLaunchIcon,
  SquaresFourIcon,
  StackIcon,
  TableIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMarca } from "@/components/nav/logo";
import { MobileNav } from "@/components/nav/mobile-nav";
import { Shell } from "@/components/nav/shell";
import { SidebarContent } from "@/components/nav/sidebar";
import type { GrupoNav } from "@/components/nav/sidebar-nav";
import { ThemeToggle } from "@/components/nav/theme-toggle";
import { TopBar, type Miga } from "@/components/nav/top-bar";
import { Paleta, type ComandoPaleta } from "@/components/navegacion/paleta";
import { Kbd } from "@/components/ui/kbd";
import { ACCION_SECUNDARIA, FOCO } from "@/lib/estilos";
import type { IconoComponente } from "@/lib/iconos";
import { cn } from "@/lib/utils";
import { CATALOGO, type IdGrupo } from "./catalogo";

const ICONOS: Record<IdGrupo, IconoComponente> = {
  empezar: RocketLaunchIcon,
  fundamentos: PaletteIcon,
  botones: CursorClickIcon,
  formularios: CursorTextIcon,
  fechas: CalendarBlankIcon,
  datos: TableIcon,
  feedback: BellIcon,
  superposiciones: StackIcon,
  navegacion: CompassIcon,
  contenido: SquaresFourIcon,
  "app-shell": AppWindowIcon,
  ejemplos: ReceiptIcon,
};

/** El esqueleto del sitio de documentación. `publicadas` son las rutas que ya tienen página (`rutasPublicadas`). */
export function ShellDocs({ publicadas, children }: { publicadas: string[]; children: ReactNode }) {
  const [buscando, setBuscando] = useState(false);
  const hay = new Set(publicadas);

  const grupos: GrupoNav[] = CATALOGO.map((grupo) => ({
    titulo: grupo.titulo,
    id: grupo.id,
    colapsable: true,
    abiertoPorDefecto: grupo.id === "empezar",
    items: grupo.entradas.map((e) => ({ label: e.titulo, icon: ICONOS[grupo.id], href: hay.has(e.href) ? e.href : undefined, exacto: true })),
  }));

  // ⌘K solo ofrece lo que se puede abrir: lo pendiente se ve, deshabilitado, en el menú y en la Introducción.
  const comandos: ComandoPaleta[] = CATALOGO.flatMap((grupo) =>
    grupo.entradas.filter((e) => hay.has(e.href)).map((e) => ({ id: e.slug, label: e.titulo, grupo: grupo.titulo, icon: ICONOS[grupo.id], href: e.href })),
  );

  // La primera miga cuyo prefijo coincide gana: la raíz, que coincide con todo, va al final.
  const migas: Miga[] = [
    { prefijo: "/galeria", seccion: "Empezar", pagina: "Galería" },
    ...CATALOGO.flatMap((grupo) => grupo.entradas.map((e) => ({ prefijo: e.href, seccion: grupo.titulo, pagina: e.titulo }))),
  ].sort((a, b) => b.prefijo.length - a.prefijo.length);

  // La galería monta su propia paleta de muestra, que también escucha ⌘K: se atiende antes (captura) y no llega a ella.
  useEffect(() => {
    function atajo(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      e.stopPropagation();
      setBuscando((v) => !v);
    }
    window.addEventListener("keydown", atajo, { capture: true });
    return () => window.removeEventListener("keydown", atajo, { capture: true });
  }, []);

  const menu = (
    <SidebarContent
      marca={<LogoMarca nombre="khipu" sufijo=" ds" href="/" />}
      grupos={grupos}
      etiquetaMenu="Documentación"
      acordeonNav
      pie={
        <>
          <Link href="/galeria" className={cn("rounded-md px-3 py-1 text-control text-muted-foreground hover:text-foreground", FOCO)}>
            Galería en una página
          </Link>
          {/* En el teléfono el tema no entra en la barra superior: está en el cajón del menú. */}
          <ThemeToggle className="self-start sm:hidden" />
        </>
      }
    />
  );

  return (
    <Shell
      sidebar={menu}
      topBar={
        <TopBar
          migas={migas}
          migaComoTitulo={false}
          menuMovil={<MobileNav>{menu}</MobileNav>}
          buscador={false}
          acciones={
            <>
              <button type="button" className={ACCION_SECUNDARIA} onClick={() => setBuscando(true)}>
                <MagnifyingGlassIcon weight="bold" aria-hidden className="size-4" />
                Buscar
                <Kbd className="max-sm:hidden">⌘K</Kbd>
              </button>
              <ThemeToggle className="max-sm:hidden" />
            </>
          }
        />
      }
    >
      {children}
      <Paleta comandos={comandos} open={buscando} onOpenChange={setBuscando} placeholder="Buscar en la documentación…" etiqueta="Buscar en la documentación" />
    </Shell>
  );
}
