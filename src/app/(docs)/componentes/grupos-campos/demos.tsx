"use client";

import { useState } from "react";
import { GlobeIcon } from "@phosphor-icons/react";
import { Campo, Entrada, Formulario } from "@/components/formularios/campo";
import { GrupoCampos } from "@/components/formularios/grupo-campos";
import { GrupoEntrada } from "@/components/formularios/grupo-entrada";
import { SelectCampo } from "@/components/formularios/select-campo";
import { Button } from "@/components/ui/button";

export function Seccion() {
  return (
    <Formulario className="w-full" onSubmit={(e) => e.preventDefault()}>
      <GrupoCampos leyenda="Persona de contacto" descripcion="Una sección del formulario">
        <Campo id="d-contacto" etiqueta="Nombre">
          <Entrada id="d-contacto" defaultValue="Ana Quispe" />
        </Campo>
        <Campo id="d-contacto-correo" etiqueta="Correo">
          <Entrada id="d-contacto-correo" type="email" defaultValue="ana@example.com" />
        </Campo>
      </GrupoCampos>
    </Formulario>
  );
}

export function Deshabilitado() {
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-web-off" etiqueta="Dominio">
        <GrupoEntrada prefijo="https://">
          <Entrada id="d-web-off" defaultValue="acme.example" disabled />
        </GrupoEntrada>
      </Campo>
    </div>
  );
}

export function Adornos() {
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-web" etiqueta="Sitio web" ayuda="Sin el protocolo">
        <GrupoEntrada prefijo="https://" sufijo={<GlobeIcon className="size-4" />}>
          <Entrada id="d-web" placeholder="acme.example" />
        </GrupoEntrada>
      </Campo>
    </div>
  );
}

export function Acciones() {
  const [pais, setPais] = useState("+51");
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-cupon" etiqueta="Cupón" error="Ese cupón ya venció.">
        <GrupoEntrada accionFin={<Button size="xs" variant="ghost">Aplicar</Button>}>
          <Entrada id="d-cupon" defaultValue="VERANO" />
        </GrupoEntrada>
      </Campo>
      <Campo id="d-telefono" etiqueta="Teléfono">
        <GrupoEntrada accionInicio={<SelectCampo id="d-telefono-pais" etiqueta="Código de país" mono opciones={["+51", "+56", "+57"].map((c) => ({ value: c, label: c }))} valor={pais} onCambio={setPais} />}>
          <Entrada id="d-telefono" inputMode="tel" placeholder="900 000 000" />
        </GrupoEntrada>
      </Campo>
    </div>
  );
}
