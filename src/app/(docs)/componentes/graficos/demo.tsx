"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { GraficoAnillos, GraficoBarras, GraficoDona, GraficoLineas } from "@/components/datos/grafico";

const MESES = ["Abr", "May", "Jun", "Jul", "Ago", "Set"];

export function Demo() {
  return (
    <>
      <Variante titulo="Barras agrupadas">
        <GraficoBarras className="w-full" titulo="Registros por mes" categorias={MESES} series={[{ nombre: "Web", valores: [120, 140, 135, 160, 172, 190] }, { nombre: "Móvil", valores: [80, 95, 90, 110, 120, 118] }]} />
      </Variante>
      <Variante titulo="Barras apiladas">
        <GraficoBarras
          className="w-full"
          apiladas
          titulo="Tareas cerradas por equipo"
          categorias={MESES}
          series={[
            { nombre: "Diseño", valores: [12, 14, 13, 16, 17, 19] },
            { nombre: "Desarrollo", valores: [18, 19, 21, 20, 24, 26] },
            { nombre: "Soporte", valores: [6, 4, 9, 5, 8, 7] },
          ]}
        />
      </Variante>
      <Variante titulo="Líneas con área y meta">
        <GraficoLineas
          className="w-full"
          area
          titulo="Usuarios activos (miles)"
          categorias={MESES}
          series={[
            { nombre: "Real", valores: [82, 95, 91, 110, 121, 128] },
            { nombre: "Meta", valores: [100, 100, 100, 110, 110, 110], discontinua: true },
          ]}
          formato={(v) => `${v}k`}
          descripcion="Los usuarios activos superan la meta desde agosto."
        />
      </Variante>
      <Variante titulo="Dona (desde la sexta parte, «Otros»)">
        <GraficoDona
          className="w-full"
          titulo="Visitas por origen"
          partes={[
            { nombre: "Búsqueda", valor: 5200 },
            { nombre: "Directo", valor: 3100 },
            { nombre: "Redes", valor: 1900 },
            { nombre: "Correo", valor: 260 },
            { nombre: "Referidos", valor: 90 },
            { nombre: "Anuncios", valor: 50 },
          ]}
          centro="10,600"
        />
      </Variante>
      <Variante titulo="Anillos de avance">
        <GraficoAnillos className="w-full" titulo="Avance del trimestre" series={[{ nombre: "Diseño", valor: 80 }, { nombre: "Desarrollo", valor: 62 }, { nombre: "Pruebas", valor: 35 }]} centro="59%" />
      </Variante>
      <Variante titulo="Sin datos todavía">
        <GraficoBarras className="w-full" enteros titulo="Incidentes de la semana" categorias={["Lun", "Mar", "Mié", "Jue"]} series={[{ nombre: "Incidentes", valores: [0, 0, 0, 0] }]} alto={120} />
      </Variante>
    </>
  );
}
