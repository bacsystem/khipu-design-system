"use client";

import { TabsRuta } from "@/components/navegacion/tabs-ruta";

// Las pestañas son rutas reales de la demo: «Documentos» (exacta: no sigue activa en /ejemplos/series) y «Series».
const ITEMS_TABS = [
  { href: "/ejemplos/facturacion", etiqueta: "Documentos", contador: 136, exacto: true },
  { href: "/ejemplos/series", etiqueta: "Series", contador: "4 activas", tonoContador: "ok" as const },
];

/** `TabsRuta` en sus dos estilos, sobre las dos rutas de la demo. */
export function DemoTabsRuta() {
  return (
    <div className="grid gap-3">
      <TabsRuta etiqueta="Secciones de facturación (subrayadas)" items={ITEMS_TABS} />
      <TabsRuta etiqueta="Secciones de facturación (segmentadas)" items={ITEMS_TABS} estilo="segmentado" />
    </div>
  );
}
