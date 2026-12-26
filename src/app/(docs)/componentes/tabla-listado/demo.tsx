"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { TablaListado, type ColumnaListado } from "@/components/datos/tabla-listado";

type Cliente = { id: string; nombre: string; correo: string; ciudad: string; pedidos: number };
const CLIENTES: Cliente[] = [
  ["Acme", "compras@acme.example", "Lima", 18],
  ["Globex", "hola@globex.example", "Bogotá", 7],
  ["Initech", "equipo@initech.example", "Santiago", 12],
  ["Umbrella", "info@umbrella.example", "Quito", 3],
  ["Stark", "ventas@stark.example", "Lima", 25],
  ["Wayne", "contacto@wayne.example", "La Paz", 9],
  ["Hooli", "soporte@hooli.example", "Bogotá", 4],
  ["Vehement", "admin@vehement.example", "Lima", 1],
  ["Massive", "info@massive.example", "Quito", 16],
  ["Soylent", "pedidos@soylent.example", "Santiago", 6],
  ["Tyrell", "compras@tyrell.example", "Lima", 11],
  ["Cyberdyne", "hola@cyberdyne.example", "Bogotá", 2],
].map(([nombre, correo, ciudad, pedidos], i) => ({ id: String(i + 1), nombre: String(nombre), correo: String(correo), ciudad: String(ciudad), pedidos: Number(pedidos) }));

const COLUMNAS: ColumnaListado<Cliente>[] = [
  { id: "nombre", titulo: "Cliente", ordenable: true, ocultable: false },
  { id: "correo", titulo: "Correo" },
  { id: "ciudad", titulo: "Ciudad", ordenable: true, ocultaInicial: true },
  { id: "pedidos", titulo: "Pedidos", ordenable: true, alinear: "derecha", className: "font-mono" },
];

export function Demo() {
  return (
    <>
      <Variante titulo="Buscador, columnas visibles, exportar e imprimir">
        <div className="w-full min-w-0">
          <TablaListado
            titulo="Clientes"
            columnas={COLUMNAS}
            filas={CLIENTES}
            clave={(c) => c.id}
            unidad="clientes"
            placeholderBusqueda="Buscar por nombre o correo…"
            claveAlmacenamiento="khipu-ds-demo:clientes:columnas"
            anchoMinimo="34rem"
          />
        </div>
      </Variante>
      <Variante titulo="Vacío, sin buscador ni exportación">
        <div className="w-full min-w-0">
          <TablaListado titulo="Clientes archivados" columnas={COLUMNAS} filas={[]} clave={(c) => c.id} unidad="clientes" buscar={false} exportar={false} vacio="No hay clientes archivados." />
        </div>
      </Variante>
    </>
  );
}
