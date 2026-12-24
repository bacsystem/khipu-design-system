"use client";

import { CaretRightIcon, CaretUpDownIcon, PaletteIcon, ShieldCheckIcon, SignOutIcon } from "@phosphor-icons/react";
import type { IconoComponente } from "@/lib/iconos";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Menu, MenuContent, MenuItem, MenuLinkItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { useApariencia } from "@/components/apariencia";
import { useDiseno } from "@/components/diseno";
import { useRail } from "@/components/nav/rail";
import { PanelApariencia, type TextosPanelApariencia } from "@/components/nav/panel-apariencia";
import { type TextosThemeToggle, ThemeToggle } from "@/components/nav/theme-toggle";
import { ROTULO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export type UsuarioMenu = {
  /** Nombre visible; si falta se usa la parte local del correo. */
  nombre?: string;
  email: string;
  /** Etiqueta legible del rol ("Administrador"). */
  rol?: string;
  /** URL de la foto (p. ej. la de Google). Si falta o no carga, se ven las iniciales. */
  foto?: string;
};

export type AccionMenu = {
  label: string;
  icon: IconoComponente;
  /** Con `href` se renderiza como enlace (abre en pestaña nueva si `externo`). */
  href?: string;
  externo?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
};

/** Textos de `MenuUsuario` más los de `ThemeToggle` y `PanelApariencia`: pasa los que quieras traducir, el resto queda en castellano. */
export type TextosMenuUsuario = {
  /** `aria-label` del disparador. */
  menu: string;
  cuenta: string;
  /** Rótulo del tema en el menú; el panel de apariencia usa el mismo (`TextosPanelApariencia.tema`). */
  tema: string;
  /** Ítem que abre el panel de apariencia. */
  apariencia: string;
};

export const TEXTOS_MENU_USUARIO_ES: TextosMenuUsuario = {
  menu: "Menú de usuario",
  cuenta: "Tu cuenta",
  tema: "Tema",
  apariencia: "Apariencia…",
};

/**
 * Avatar de la cuenta en el color del acento: la foto si hay `foto` y carga, si no las iniciales. Sin referrer, porque las
 * fotos de un proveedor (Google) se sirven desde su dominio y no deben recibir la URL de la app.
 */
function AvatarCuenta({ usuario }: { usuario: UsuarioMenu }) {
  return (
    <Avatar
      nombre={usuario.nombre ?? usuario.email}
      src={usuario.foto}
      referrerPolicy="no-referrer"
      tamano="sm"
      className="bg-acento text-acento-texto shadow-xs"
    />
  );
}

/**
 * Bloque de usuario del sidebar: disparador tipo tarjeta (igual que SelectorContexto) y menú del mismo ancho con
 * la cuenta, el tema en línea (solo iconos), «Apariencia…» (abre `PanelApariencia` a la derecha con paleta, tono oscuro,
 * tipografía y diseño), acciones propias y "Cerrar sesión".
 * En el rail (`Shell rail="auto"` plegado a 64 px) el disparador se reduce al avatar y el menú se abre a la derecha con ancho propio.
 */
export function MenuUsuario({
  usuario,
  acciones = [],
  onCerrarSesion,
  textoCerrarSesion = "Cerrar sesión",
  mostrarTema = true,
  mostrarDiseno = true,
  mostrarApariencia = true,
  textos: textosParciales,
}: {
  usuario: UsuarioMenu;
  acciones?: AccionMenu[];
  onCerrarSesion: () => void | Promise<void>;
  textoCerrarSesion?: string;
  mostrarTema?: boolean;
  /** Incluye el diseño en el panel «Apariencia». Solo aparece con `DisenoProvider` y dos diseños o más. */
  mostrarDiseno?: boolean;
  /** Muestra «Apariencia…» (paleta, tono oscuro y tipografía). Solo con `AparienciaProvider`. */
  mostrarApariencia?: boolean;
  /** Textos del menú, del selector de tema y del panel de apariencia, en un solo objeto. */
  textos?: Partial<TextosMenuUsuario & TextosPanelApariencia & TextosThemeToggle>;
}) {
  const textos = { ...TEXTOS_MENU_USUARIO_ES, ...textosParciales };
  const [saliendo, setSaliendo] = useState(false);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const { disenos } = useDiseno();
  const conDiseno = mostrarDiseno && disenos.length > 1;
  const { paletas } = useApariencia();
  const conApariencia = mostrarApariencia && paletas.length > 1;
  const { rail } = useRail();
  const nombre = usuario.nombre ?? usuario.email.split("@")[0] ?? usuario.email;

  async function salir() {
    setSaliendo(true);
    try {
      await onCerrarSesion();
    } finally {
      setSaliendo(false);
    }
  }

  return (
    <>
      <Menu>
        <MenuTrigger
          aria-label={textos.menu}
          className={cn(
            "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl bg-secondary p-2 text-left transition-colors outline-none select-none rail:justify-center rail:bg-transparent rail:p-1",
            "hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring data-popup-open:bg-secondary",
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <AvatarCuenta usuario={usuario} />
            <div className="min-w-0 overflow-hidden rail:hidden">
              <p className="truncate text-control leading-tight font-medium text-foreground">{nombre}</p>
              <p className="truncate text-etiqueta leading-tight text-muted-foreground">{usuario.email}</p>
            </div>
          </div>
          <CaretUpDownIcon weight="bold" className="size-4 shrink-0 text-muted-foreground/70 rail:hidden" />
        </MenuTrigger>

        {/* Mismo ancho y alineación que el disparador: no invade el contenido principal. */}
        <MenuContent side={rail ? "right" : "top"} align={rail ? "end" : "start"} className={rail ? "w-64 min-w-0" : "w-(--anchor-width) min-w-0"}>
          <div className="px-2 pt-1.5 pb-1 text-etiqueta font-medium text-muted-foreground">{textos.cuenta}</div>
          <div className="flex items-start gap-2.5 rounded-lg bg-accent py-1.5 pr-2 pl-2 text-accent-foreground">
            <AvatarCuenta usuario={usuario} />
            <div className="min-w-0 flex-1">
              <p className="text-control leading-tight font-medium">{nombre}</p>
              <p className="mt-0.5 text-etiqueta leading-snug break-all text-muted-foreground">{usuario.email}</p>
              {usuario.rol ? <p className="mt-0.5 text-etiqueta leading-tight text-muted-foreground">{usuario.rol}</p> : null}
            </div>
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
          </div>

          {mostrarTema ? (
            <>
              <MenuSeparator />
              <div className="flex items-center justify-between gap-3 px-2 py-1.5">
                <span className={ROTULO}>{textos.tema}</span>
                <ThemeToggle textos={textosParciales} />
              </div>
            </>
          ) : null}

          {conDiseno || conApariencia ? (
            <MenuItem onClick={() => setPanelAbierto(true)}>
              <PaletteIcon />
              <span className="flex-1">{textos.apariencia}</span>
              <CaretRightIcon weight="bold" className="size-3.5 text-texto-terciario" />
            </MenuItem>
          ) : null}

          {acciones.length > 0 ? (
            <>
              <MenuSeparator />
              {acciones.map((a) => {
                const Icono = a.icon;
                return a.href ? (
                  <MenuLinkItem key={a.label} href={a.href} target={a.externo ? "_blank" : undefined} title={a.title}>
                    <Icono />
                    {a.label}
                  </MenuLinkItem>
                ) : (
                  <MenuItem key={a.label} onClick={a.onClick} disabled={a.disabled} title={a.title}>
                    <Icono />
                    {a.label}
                  </MenuItem>
                );
              })}
            </>
          ) : null}

          <MenuSeparator />
          <MenuItem variant="destructive" disabled={saliendo} onClick={salir}>
            <SignOutIcon />
            {textoCerrarSesion}
          </MenuItem>
        </MenuContent>
      </Menu>
      {conDiseno || conApariencia ? <PanelApariencia open={panelAbierto} onOpenChange={setPanelAbierto} textos={textosParciales} /> : null}
    </>
  );
}
