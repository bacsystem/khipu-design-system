"use client";

import { useState } from "react";
import { Variante } from "@/app/_docs/pagina-componente";
import { NumeroAnimado } from "@/components/patrones/numero-animado";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

const VALORES = [12480, 18250, 9630];

export function Demo() {
  const [indice, setIndice] = useState(0);
  return (
    <>
      <Variante titulo="Cuenta al montarse y cuando cambia el valor">
        <NumeroAnimado valor={VALORES[indice]} className="self-center text-metrica text-foreground" />
        <button type="button" className={ACCION_SECUNDARIA} onClick={() => setIndice((i) => (i + 1) % VALORES.length)}>
          Cambiar valor
        </button>
      </Variante>
      <Variante titulo="Decimales, prefijo y sufijo">
        <NumeroAnimado valor={82.5} decimales={1} sufijo="%" className="text-metrica text-foreground" />
        <NumeroAnimado valor={1240} prefijo="+" className="text-metrica text-foreground" />
      </Variante>
    </>
  );
}
