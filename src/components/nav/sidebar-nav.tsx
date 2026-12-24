"use client";

import type { IconoComponente } from "@/lib/iconos";
import { CaretDownIcon } from "@phosphor-icons/react";
import { m } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useReducer, useRef } from "react";
import { Tooltip } from "@/components/feedback/tooltip";
import { useRail } from "@/components/nav/rail";
import { FOCO, FOCO_INTERIOR, ROTULO } from "@/lib/estilos";
import { PESO_ICONO, PESO_ICONO_ACTIVO, PESO_ICONO_FUNCIONAL } from "@/lib/iconos";
import { RESORTE } from "@/lib/movimiento";
import { ESTADO_GRUPOS_INICIAL, grupoAbierto, guardarGruposAbiertos, itemActivo, leerGruposAbiertos, reducirGrupos } from "@/lib/navegacion";
import { cn } from "@/lib/utils";

export type ItemNav = {
  /** Sin `href` el ítem se muestra deshabilitado con la etiqueta `pendiente` (patrón "próximamente"). */
  href?: string;
  label: string;
  icon: IconoComponente;
  /** Texto del chip cuando no hay href (por defecto, `textos.pronto`: «Pronto»). */
  pendiente?: string;
  /** Tooltip explicando por qué todavía no está disponible. */
  title?: string;
  /** Activo solo si la ruta es exactamente `href` (un «Inicio» en `/admin` no debe marcarse en todas las páginas que cuelgan de él). Por defecto, por prefijo. */
  exacto?: boolean;
};

export type GrupoNav = {
  titulo: string;
  items: ItemNav[];
  /** Con `true` el título es un botón que pliega y despliega el grupo. Sin él, el grupo es fijo, como siempre. */
  colapsable?: boolean;
  /** Un grupo colapsable arranca abierto (por defecto, cerrado; el que contiene la ruta activa se abre siempre). */
  abiertoPorDefecto?: boolean;
  /** Identifica al grupo en el estado recordado. Por defecto, el `titulo`; ponlo si el título se traduce, para que el estado sobreviva al cambio de idioma. */
  id?: string;
};

/**
 * Textos del botón de un grupo colapsable (`{grupo}` se sustituye por su título) y de un ítem sin `href`: `proximamente` es su tooltip
 * (`{item}` es su etiqueta) y `pronto` su píldora. El `title` y el `pendiente` del propio ítem mandan sobre ellos.
 */
export type TextosSidebarNav = { expandirGrupo: string; contraerGrupo: string; proximamente?: string; pronto?: string };

export const TEXTOS_SIDEBAR_NAV_ES: Required<TextosSidebarNav> = {
  expandirGrupo: "Expandir {grupo}",
  contraerGrupo: "Contraer {grupo}",
  proximamente: "{item}: próximamente",
  pronto: "Pronto",
};

/** Clave de `localStorage` donde se recuerdan los grupos abiertos (cámbiala si la app aloja más de un sidebar o usa un prefijo propio). */
export const CLAVE_GRUPOS_NAV = "khipu-sidebar-grupos";

// Sin overflow-hidden: recortaría el fondo activo mientras se desliza desde otro ítem. La etiqueta trunca por su cuenta (min-w-0).
// `isolate` deja el fondo activo (-z-10) detrás del icono y del texto.
// En el rail (`Shell rail="auto"` plegado) el ítem es un cuadrado de solo icono; la etiqueta queda como texto para el lector de pantalla.
const ITEM_BASE = "relative isolate flex w-full min-w-0 items-center gap-2.5 rounded-full px-3 py-[7px] text-control rail:mx-auto rail:size-10 rail:justify-center rail:p-0";

/** Cuánto tiempo, tras cambiar de ruta o de rail, se sigue llevando el ítem activo a la vista cuando termina una transición de altura (cubre `--duracion-media` con margen). */
const VENTANA_ACTIVO_MS = 1000;

const idGrupo = (grupo: GrupoNav) => grupo.id ?? grupo.titulo;
const esActivo = itemActivo;
const contieneActiva = (grupo: GrupoNav, pathname: string) => grupo.items.some((item) => esActivo(item, pathname));

/** Si un grupo colapsable está abierto cuando nadie lo ha plegado ni desplegado: lo pide el grupo o contiene la ruta activa. */
const abiertoPorOmision = (grupo: GrupoNav, pathname: string) => Boolean(grupo.abiertoPorDefecto) || contieneActiva(grupo, pathname);

/**
 * Navegación del sidebar por grupos; el ítem activo se detecta por prefijo de la ruta actual y su fondo se desliza al cambiar.
 * Un grupo con `colapsable` se pliega desde su título: el que contiene la ruta activa se abre solo y el estado se recuerda en `localStorage`.
 * Con `acordeon`, a lo más un grupo colapsable queda abierto: abrir otro (o navegar a una ruta suya) cierra el anterior.
 * En el rail (`Shell rail="auto"` plegado a 64 px) los ítems son solo icono con un `Tooltip` a la derecha, los títulos de grupo se ocultan y los grupos colapsables
 * se muestran abiertos (aplanados); al expandir vuelve el estado de cada grupo.
 */
export function SidebarNav({
  grupos,
  etiqueta,
  textos: textosParciales,
  claveAlmacenamiento = CLAVE_GRUPOS_NAV,
  acordeon = false,
}: {
  grupos: GrupoNav[];
  etiqueta?: string;
  textos?: Partial<TextosSidebarNav>;
  claveAlmacenamiento?: string;
  /** Modo acordeón: a lo más un grupo colapsable abierto; abrir uno (o llegar a una ruta suya) cierra los demás. Sirve cuando los grupos abiertos a la vez no caben sin desplazar. */
  acordeon?: boolean;
}) {
  const textos = { ...TEXTOS_SIDEBAR_NAV_ES, ...textosParciales };
  const pathname = usePathname();
  const { rail } = useRail();
  // Un layoutId por instancia: el sidebar de escritorio y el del menú móvil no comparten indicador.
  const idIndicador = useId();
  const idBase = useId();
  // Lo que el usuario eligió (se guarda) va aparte de lo que abrió la ruta (no se guarda); lo demás se deriva en el render, así un grupo que aparece después también arranca bien.
  const [estado, despachar] = useReducer(reducirGrupos, ESTADO_GRUPOS_INICIAL);
  const grupoActivo = grupos.find((g) => g.colapsable && contieneActiva(g, pathname));
  const activo = grupoActivo ? idGrupo(grupoActivo) : undefined;
  // Los ids de los grupos colapsables, estables entre renders mientras no cambien (los efectos dependen de ellos).
  const claveIds = JSON.stringify(grupos.filter((g) => g.colapsable).map(idGrupo));
  const exclusivo = useMemo(() => (acordeon ? (JSON.parse(claveIds) as string[]) : undefined), [acordeon, claveIds]);
  const abiertoDe = (grupo: GrupoNav) => grupoAbierto(estado, idGrupo(grupo), abiertoPorOmision(grupo, pathname));
  // En acordeón se muestra uno solo aunque el estado traiga varios (lo recordado de antes, o varios `abiertoPorDefecto`): el de la ruta activa, o el primero.
  const unicoAbierto = acordeon ? (grupoActivo && abiertoDe(grupoActivo) ? grupoActivo : grupos.find((g) => g.colapsable && abiertoDe(g))) : undefined;

  // Lo recordado se lee tras montar (en el servidor no hay localStorage), una vez por clave.
  useEffect(() => {
    despachar({ tipo: "recordado", guardado: leerGruposAbiertos(claveAlmacenamiento) });
  }, [claveAlmacenamiento]);

  // Al llegar a una ruta, su grupo se abre aunque estuviera plegado.
  useEffect(() => {
    if (activo) despachar({ tipo: "ruta", id: activo, exclusivo });
  }, [activo, exclusivo]);

  // El ítem activo queda a la vista dentro de la zona que se desplaza: al cargar, al cambiar de ruta y al plegar o desplegar el rail
  // (plegado, decenas de iconos no entran y el activo quedaba debajo). `block: "nearest"` no mueve nada si ya se ve.
  // Plegar el rail abre los grupos colapsables, y llegar a una ruta abre el suyo, con una transición de altura (grid-rows): mientras dura,
  // el activo sigue bajando, así que se lleva a la vista otra vez al terminar cada una. Solo durante un momento, para no devolver la vista
  // al activo cuando después el usuario abre otro grupo.
  const refNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = refNav.current;
    if (!nav) return;
    const llevarActivoALaVista = () => nav.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
    const alTerminarAltura = (evento: TransitionEvent) => {
      if (evento.propertyName === "grid-template-rows") llevarActivoALaVista();
    };
    llevarActivoALaVista();
    nav.addEventListener("transitionend", alTerminarAltura);
    const fin = window.setTimeout(() => nav.removeEventListener("transitionend", alTerminarAltura), VENTANA_ACTIVO_MS);
    return () => {
      window.clearTimeout(fin);
      nav.removeEventListener("transitionend", alTerminarAltura);
    };
  }, [pathname, rail]);

  function alternar(id: string, abierto: boolean) {
    const accion = { tipo: "alternar", id, abierto, exclusivo } as const;
    guardarGruposAbiertos(claveAlmacenamiento, reducirGrupos(estado, accion).elegidos);
    despachar(accion);
  }

  return (
    <nav ref={refNav} aria-label={etiqueta} className="grid w-full grid-cols-1 gap-4 px-2.5 pt-2 pb-3 rail:gap-2 rail:px-2">
      {grupos.map((grupo, indice) => {
        const items = grupo.items.map((item) => <ItemSidebar key={item.href ?? item.label} item={item} pathname={pathname} idIndicador={idIndicador} rail={rail} textos={textos} />);
        // En el rail los títulos se ocultan: una línea fina separa un grupo del anterior para que los iconos no lean como una sola lista.
        // Con el gris del borde del pie (`border-border/60`): `sidebar-border` puede ser transparente en algunos temas.
        const claseGrupo = cn("grid w-full grid-cols-1 gap-0.5", indice > 0 && "rail:border-t rail:border-border/60 rail:pt-2");
        if (!grupo.colapsable) {
          return (
            <div key={grupo.titulo} className={claseGrupo}>
              <span className={cn("truncate px-3 pt-1 pb-1.5 rail:hidden", ROTULO)}>{grupo.titulo}</span>
              {items}
            </div>
          );
        }
        const id = idGrupo(grupo);
        const abierto = acordeon ? grupo === unicoAbierto : abiertoDe(grupo);
        // El id del DOM va por posición: el del grupo puede ser su título, con espacios, que romperían `aria-controls`.
        const idPanel = `${idBase}-grupo-${indice}`;
        const accion = (abierto ? textos.contraerGrupo : textos.expandirGrupo).replace("{grupo}", grupo.titulo);
        return (
          <div key={grupo.titulo} className={claseGrupo}>
            <button
              type="button"
              aria-expanded={abierto}
              aria-controls={idPanel}
              title={accion}
              onClick={() => alternar(id, abierto)}
              className={cn("flex min-h-8 w-full min-w-0 items-center justify-between gap-2 rounded-full px-3 pt-1 pb-1.5 text-left transition-colors duration-(--duracion-rapida) ease-salida hover:text-foreground rail:hidden", FOCO, ROTULO)}
            >
              <span className="truncate">{grupo.titulo}</span>
              <CaretDownIcon weight={PESO_ICONO_FUNCIONAL} aria-hidden className={cn("size-3 shrink-0 motion-safe:transition-transform motion-safe:duration-(--duracion-media) motion-safe:ease-salida", abierto ? "rotate-180" : "")} />
            </button>
            {/* El despliegue anima la altura con grid-rows (0fr→1fr), solo si el sistema permite movimiento. Cerrado, `inert` quita sus ítems del teclado y del lector. */}
            <div
              id={idPanel}
              inert={!abierto && !rail}
              className={cn("grid grid-cols-1 motion-safe:transition-[grid-template-rows] motion-safe:duration-(--duracion-media) motion-safe:ease-salida", abierto ? "grid-rows-[1fr]" : "grid-rows-[0fr] rail:grid-rows-[1fr]")}
            >
              <div className="-mx-1 min-h-0 overflow-hidden px-1">
                <div className="grid grid-cols-1 gap-0.5">{items}</div>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}

function ItemSidebar({ item, pathname, idIndicador, rail, textos }: { item: ItemNav; pathname: string; idIndicador: string; rail: boolean; textos: Required<TextosSidebarNav> }) {
  const Icono = item.icon;
  if (!item.href) {
    return (
      <span aria-disabled="true" title={item.title ?? textos.proximamente.replace("{item}", () => item.label)} className={cn(ITEM_BASE, "cursor-not-allowed text-muted-foreground/60")}>
        <Icono weight={PESO_ICONO} className="size-[18px] shrink-0 text-muted-foreground/50" />
        <span className="min-w-0 flex-1 truncate rail:sr-only">{item.label}</span>
        <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-etiqueta font-medium whitespace-nowrap rail:sr-only">{item.pendiente ?? textos.pronto}</span>
      </span>
    );
  }
  const active = esActivo(item, pathname);
  const enlace = (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        ITEM_BASE,
        // Hacia dentro: la zona de navegación se desplaza y los grupos plegables recortan.
        FOCO_INTERIOR,
        "transition-colors duration-(--duracion-rapida) ease-salida",
        active ? "font-semibold text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      {active ? <m.span layoutId={`${idIndicador}-activo`} aria-hidden transition={RESORTE} className="absolute inset-0 -z-10 rounded-full border border-acento-borde bg-sidebar-primary" /> : null}
      <Icono weight={active ? PESO_ICONO_ACTIVO : PESO_ICONO} className={cn("size-[18px] shrink-0", active ? "text-current" : "text-muted-foreground")} />
      <span className="min-w-0 flex-1 truncate rail:sr-only">{item.label}</span>
    </Link>
  );
  // El tooltip solo en el rail: expandido, la etiqueta ya se ve.
  return rail ? (
    <Tooltip texto={item.label} lado="right">
      {enlace}
    </Tooltip>
  ) : (
    enlace
  );
}
