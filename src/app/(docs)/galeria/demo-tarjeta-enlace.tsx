"use client";

import { BuildingsIcon, CursorClickIcon, FileTextIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";
import { TarjetaEnlace } from "@/components/patrones/tarjeta-enlace";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

/** Galería: tarjetas clicables enteras, con y sin controles propios. */
export function DemoTarjetaEnlace({ className, style }: { className: string; style: React.CSSProperties }) {
  const [fijada, setFijada] = useState(false);
  return (
    <section className={className} style={style}>
      <CabeceraSeccion icon={CursorClickIcon} titulo="Tarjeta enlace" subtitulo="tarjeta-enlace · toda la tarjeta es el enlace" conBorde={false} className="px-0 py-0" />
      <div className="grid gap-3 rounded-xl bg-background p-3 sm:grid-cols-2">
        <TarjetaEnlace titulo="Series" descripcion="Numeración de facturas y boletas." icono={<FileTextIcon />} render={<Link href="/ejemplos/series" />} />
        <TarjetaEnlace
          titulo="ACME PERÚ S.A.C."
          descripcion="RUC 20123456789"
          icono={<BuildingsIcon />}
          href="#acme"
          accion={
            <button type="button" aria-pressed={fijada} className={ACCION_SECUNDARIA} onClick={() => setFijada((v) => !v)}>
              {fijada ? "Fijada" : "Fijar"}
            </button>
          }
        />
      </div>
    </section>
  );
}
