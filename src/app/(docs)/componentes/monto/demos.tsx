"use client";

import { useState } from "react";
import { Campo } from "@/components/formularios/campo";
import { EntradaMonto } from "@/components/formularios/entrada-monto";
import { FOCO } from "@/lib/estilos";
import { cn } from "@/lib/utils";

export function ConMoneda() {
  const [monto, setMonto] = useState<number | null>(2360);
  const [moneda, setMoneda] = useState("PEN");
  return (
    <div className="w-full max-w-sm">
      <Campo id="d-monto" etiqueta="Presupuesto" ayuda="Se formatea al salir del campo">
        <EntradaMonto id="d-monto" valor={monto} onCambio={setMonto} moneda={moneda} onMoneda={setMoneda} />
      </Campo>
    </div>
  );
}

export function NoAdivina() {
  const [monto, setMonto] = useState<number | null>(null);
  const [externo, setExterno] = useState<number | null>(null);
  const [visible, setVisible] = useState(true);
  const [motivo, setMotivo] = useState<string | null>(null);
  const [enviado, setEnviado] = useState<string | null>(null);
  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(e) => {
        e.preventDefault();
        setEnviado(String(monto ?? 0));
      }}
    >
      <Campo id="d-monto-aviso" etiqueta="Importe" ayuda="Escribe «1,234», «1,5,5», «1.234» o «-50»: el campo avisa y entrega null; Enter no envía el formulario mientras haya aviso">
        {visible ? (
          <EntradaMonto
            id="d-monto-aviso"
            valor={externo ?? monto}
            onCambio={(v) => {
              setExterno(null);
              setMonto(v ?? 0);
            }}
            onInvalido={setMotivo}
          />
        ) : (
          <span className="text-control text-muted-foreground">(campo oculto)</span>
        )}
      </Campo>
      <div className="mt-1 flex flex-wrap gap-2">
        <button type="button" id="g-monto-poner-100" className={cn("rounded-sm text-etiqueta underline", FOCO)} onClick={() => setExterno(100)}>poner 100 desde fuera</button>
        <button type="button" id="g-monto-ocultar" className={cn("rounded-sm text-etiqueta underline", FOCO)} onClick={() => setVisible((v) => !v)}>mostrar u ocultar el campo</button>
      </div>
      <p className="mt-1 text-etiqueta text-muted-foreground">
        onInvalido: {motivo ?? "null"} · enviado: {enviado ?? "nada"}
      </p>
    </form>
  );
}

export function Estados() {
  const [ajuste, setAjuste] = useState<number | null>(-50);
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Campo id="d-monto-ajuste" etiqueta="Ajuste (con signo)" ayuda="permitirNegativo: «-50» vale -50">
        <EntradaMonto id="d-monto-ajuste" valor={ajuste} onCambio={setAjuste} permitirNegativo />
      </Campo>
      <Campo id="d-monto-error" etiqueta="Tope de gasto" error="Indica un importe.">
        <EntradaMonto id="d-monto-error" valor={null} onCambio={() => {}} />
      </Campo>
      <Campo id="d-monto-off" etiqueta="Cuota">
        <EntradaMonto id="d-monto-off" valor={120} onCambio={() => {}} moneda="USD" disabled />
      </Campo>
    </div>
  );
}
