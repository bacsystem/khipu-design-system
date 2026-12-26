"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaDecimal } from "@/components/formularios/entrada-decimal";

export function Simple() {
  const [descuento, setDescuento] = useState<number | null>(12.5);
  const [piezas, setPiezas] = useState<number | null>(3);
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-descuento" etiqueta="Descuento" ayuda="Escribe 12,5 o 12.5; máximo 100">
        <EntradaDecimal id="d-descuento" valor={descuento} onCambio={setDescuento} min={0} max={100} sufijo="%" />
      </Campo>
      <Campo id="d-piezas" etiqueta="Piezas" ayuda="Solo enteros (decimales={0})">
        <EntradaDecimal id="d-piezas" valor={piezas} onCambio={setPiezas} decimales={0} min={0} alinear="izquierda" />
      </Campo>
    </div>
  );
}

export function Numero() {
  const [cantidad, setCantidad] = useState(5);
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-cantidad" etiqueta="Cantidad" ayuda="onCambio={(v) => set(v ?? 0)}: borrar y teclear 7 deja 7">
        <EntradaDecimal id="d-cantidad" valor={cantidad} onCambio={(v) => setCantidad(v ?? 0)} decimales={0} />
      </Campo>
    </div>
  );
}

export function Estados() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-peso-error" etiqueta="Peso" error="Indica el peso.">
        <EntradaDecimal id="d-peso-error" valor={null} onCambio={() => {}} sufijo="kg" />
      </Campo>
      <Campo id="d-peso-off" etiqueta="Avance">
        <EntradaDecimal id="d-peso-off" valor={40} onCambio={() => {}} sufijo="%" disabled />
      </Campo>
    </div>
  );
}
