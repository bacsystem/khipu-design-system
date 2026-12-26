"use client";

import { TrayIcon } from "@phosphor-icons/react";
import { Variante } from "@/app/_docs/pagina-componente";
import { CONTENEDOR_TABLA, FilaVacia } from "@/components/patrones/pie-tabla";
import { DatoPlegado, Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CABECERA_TABLA } from "@/lib/estilos";
import { cn } from "@/lib/utils";

const PRODUCTOS = [
  { nombre: "Escritorio regulable", categoria: "Muebles", existencias: 14 },
  { nombre: "Silla de oficina", categoria: "Muebles", existencias: 32 },
  { nombre: "Lámpara de mesa", categoria: "Iluminación", existencias: 7 },
];

export function Demo() {
  return (
    <>
      <Variante titulo="Con totales y columna que se pliega en pantallas angostas">
        <div className={cn(CONTENEDOR_TABLA, "w-full")}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className={CABECERA_TABLA}>Producto</TableHead>
                <TableHead className={CABECERA_TABLA} visibleDesde="sm">
                  Categoría
                </TableHead>
                <TableHead className={cn(CABECERA_TABLA, "text-right")}>Existencias</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PRODUCTOS.map((p) => (
                <TableRow key={p.nombre}>
                  <TableCell className="whitespace-normal">
                    {p.nombre}
                    <DatoPlegado desde="sm" className="text-etiqueta text-muted-foreground">
                      {p.categoria}
                    </DatoPlegado>
                  </TableCell>
                  <TableCell visibleDesde="sm">{p.categoria}</TableCell>
                  <TableCell className="text-right font-mono">{p.existencias}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell>Total</TableCell>
                <TableCell visibleDesde="sm" />
                <TableCell className="text-right font-mono">{PRODUCTOS.reduce((suma, p) => suma + p.existencias, 0)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </Variante>
      <Variante titulo="Sin filas y cargando">
        {[
          { texto: "Todavía no hay productos.", icono: <TrayIcon aria-hidden className="size-6" /> },
          { texto: "Cargando…", icono: null },
        ].map(({ texto, icono }) => (
          <div key={texto} className={cn(CONTENEDOR_TABLA, "w-full")}>
            <Table>
              <TableBody>
                <FilaVacia columnas={3} icon={icono}>
                  {texto}
                </FilaVacia>
              </TableBody>
            </Table>
          </div>
        ))}
      </Variante>
    </>
  );
}
