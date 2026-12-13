"use client";

import { IconContext, type IconProps } from "@phosphor-icons/react";
import { ThemeProvider } from "next-themes";
import type { ComponentProps } from "react";
import { AparienciaProvider } from "@/components/apariencia";
import { DisenoProvider } from "@/components/diseno";
import { ToastProvider } from "@/components/feedback/toast";
import { TooltipProvider } from "@/components/feedback/tooltip";
import { ProveedorMovimiento } from "@/components/movimiento";
import { PESO_ICONO } from "@/lib/iconos";

/** Los temas de `ThemeToggle`: claro, oscuro o el del sistema. */
export type TemaPorDefecto = "light" | "dark" | "system";

// Fuera del render: un objeto nuevo en cada render volvería a pintar todos los iconos.
const ICONOS: IconProps = { weight: PESO_ICONO };

/**
 * attribute="class" pone `.dark` en <html>, que es lo que espera el @custom-variant de src/styles/theme.css.
 * `DisenoProvider` maneja `data-diseno`; `AparienciaProvider` la paleta y el tono oscuro (`apariencia` le pasa
 * `inicial` y `onCambio` para guardarlos en el perfil del usuario). Los iconos de Phosphor salen en duotono.
 * `temaPorDefecto` es el tema de quien todavía no eligió uno (por defecto, el del sistema); lo que la persona elige
 * se guarda y le gana siempre.
 */
export function Providers({
  children,
  apariencia,
  temaPorDefecto = "system",
}: {
  children: React.ReactNode;
  apariencia?: Omit<ComponentProps<typeof AparienciaProvider>, "children">;
  temaPorDefecto?: TemaPorDefecto;
}) {
  return (
    <ThemeProvider attribute="class" defaultTheme={temaPorDefecto} enableSystem disableTransitionOnChange>
      <DisenoProvider>
        <AparienciaProvider {...apariencia}>
          <IconContext.Provider value={ICONOS}>
            <ProveedorMovimiento>
              <TooltipProvider delay={300}>
                <ToastProvider>{children}</ToastProvider>
              </TooltipProvider>
            </ProveedorMovimiento>
          </IconContext.Provider>
        </AparienciaProvider>
      </DisenoProvider>
    </ThemeProvider>
  );
}
