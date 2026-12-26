"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { BotonCopiar } from "@/components/patrones/boton-copiar";

export function Demo() {
  return (
    <>
      <Variante titulo="Solo icono, junto al dato">
        <span className="font-mono text-control text-foreground">ana@acme.example</span>
        <BotonCopiar texto="ana@acme.example" titulo="Copiar correo" />
      </Variante>
      <Variante titulo="Con etiqueta">
        <BotonCopiar texto="CLIENTE-0042" etiqueta className="h-control rounded-lg px-2.5 text-control font-medium" />
      </Variante>
      <Variante titulo="Textos traducidos">
        <BotonCopiar texto="Acme" etiqueta titulo="Copy" textoCopiado="Copied" className="h-control rounded-lg px-2.5 text-control font-medium" />
      </Variante>
    </>
  );
}
