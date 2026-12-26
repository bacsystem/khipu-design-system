"use client";

import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { PieTabla } from "@/components/patrones/pie-tabla";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { SelectorPorPagina } from "@/components/ui/selector-por-pagina";

const TOTAL = 96;

export function Demo() {
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(10);
  const [filas, setFilas] = useState(20);
  const ultima = Math.ceil(TOTAL / porPagina);
  return (
    <>
      <Variante titulo="Pie de tabla">
        <div className="w-full min-w-0">
          <PieTabla
            desde={(pagina - 1) * porPagina + 1}
            hasta={Math.min(pagina * porPagina, TOTAL)}
            total={TOTAL}
            unidad="clientes"
            porPagina={porPagina}
            onPorPagina={(n) => {
              setPorPagina(n);
              setPagina(1);
            }}
            pagina={pagina}
            ultimaPagina={ultima}
            onPagina={setPagina}
            extremos
          />
        </div>
      </Variante>
      <Variante titulo="Piezas sueltas, con «Anterior» deshabilitado en la primera página">
        <Pagination aria-label="Páginas de ejemplo">
          <PaginationContent className="flex-wrap justify-center">
            <PaginationItem>
              <PaginationPrevious deshabilitado />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#pagina-1" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#pagina-2">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#pagina-2" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Variante>
      <Variante titulo="Filas por página">
        <SelectorPorPagina valor={filas} onCambio={setFilas} />
      </Variante>
    </>
  );
}
