"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { GraficoAnillos, GraficoBarras, GraficoDona, GraficoLineas } from "@/components/datos/grafico";
import { TARJETA } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const MESES = ["Abr", "May", "Jun", "Jul", "Ago", "Set"];
/** Visitas de cada día del mes, con algún día en cero; el último es «hoy». */
const DIAS = [3, 5, 2, 0, 1, 4, 6, 3, 2, 0, 5, 4, 3, 2, 6, 1, 0, 9, 4, 3, 2, 5, 1, 0, 3, 4, 2, 6, 3, 2, 5];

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
      <Variante titulo="Plano, dentro de otra tarjeta">
        <div className={cn(TARJETA, "grid w-full min-w-0 gap-2 p-4")}>
          <p id="graficos-dias-titulo" className="text-titulo text-foreground">
            Visitas por día
          </p>
          <GraficoBarras
            plano
            etiquetadoPor="graficos-dias-titulo"
            descripcion="Visitas de 31 días; el pico es el día 18, con 9."
            categorias={DIAS.map((_, i) => String(i + 1))}
            series={[{ nombre: "Visitas", valores: DIAS }]}
            destacado={DIAS.length - 1}
            rotuloVisible={(i) => i === 0 || i === DIAS.length - 1 || ((i + 1) % 5 === 0 && i < DIAS.length - 2)}
            tituloDeCategoria={(i) => `${i + 1} oct: ${DIAS[i]} visitas`}
            alto={160}
          />
        </div>
      </Variante>
      <Variante titulo="Sin datos todavía">
        <GraficoBarras className="w-full" enteros titulo="Incidentes de la semana" categorias={["Lun", "Mar", "Mié", "Jue"]} series={[{ nombre: "Incidentes", valores: [0, 0, 0, 0] }]} alto={120} />
      </Variante>
    </>
  );
}
