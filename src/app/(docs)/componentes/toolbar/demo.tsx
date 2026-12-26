"use client";

import { TextBIcon, TextItalicIcon, TextUnderlineIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarSeparator } from "@/components/ui/toolbar";

const ESTILOS = [
  { id: "negrita", nombre: "Negrita", Icono: TextBIcon },
  { id: "cursiva", nombre: "Cursiva", Icono: TextItalicIcon },
  { id: "subrayado", nombre: "Subrayado", Icono: TextUnderlineIcon },
];

export function Demo() {
  const [activos, setActivos] = useState<string[]>([]);
  const botones = ESTILOS.map(({ id, nombre, Icono }) => (
    <ToolbarButton key={id} aria-label={nombre} aria-pressed={activos.includes(id)} onClick={() => setActivos((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))}>
      <Icono />
    </ToolbarButton>
  ));
  return (
    <>
      <Variante titulo="Horizontal, con botones que se quedan pulsados">
        <Toolbar aria-label="Formato de texto">
          <ToolbarGroup aria-label="Estilo de fuente">{botones}</ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarButton className="w-auto px-2" onClick={() => toast.info("Insertar enlace")}>
            Enlace
          </ToolbarButton>
          <ToolbarButton className="w-auto px-2" disabled>
            Imagen
          </ToolbarButton>
        </Toolbar>
      </Variante>
      <Variante titulo="Con campo y enlace">
        <Toolbar aria-label="Zoom y ayuda" className="max-w-full">
          <ToolbarInput aria-label="Zoom" defaultValue="100 %" />
          <ToolbarSeparator />
          <ToolbarLink href="#toolbar-ayuda">Ayuda</ToolbarLink>
        </Toolbar>
        <span id="toolbar-ayuda" className="self-center text-etiqueta text-muted-foreground">
          Las flechas mueven el foco entre los controles.
        </span>
      </Variante>
      <Variante titulo="Vertical">
        <Toolbar aria-label="Formato de texto, en vertical" orientation="vertical">
          {botones}
        </Toolbar>
      </Variante>
    </>
  );
}
