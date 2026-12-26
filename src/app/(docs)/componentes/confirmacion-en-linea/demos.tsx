"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { toast } from "@/components/feedback/toast";
import { ConfirmacionEnLinea } from "@/components/patrones/confirmacion-en-linea";

const esperar = () => new Promise((resolver) => setTimeout(resolver, 1200));

export function ConfirmacionCorrecta() {
  return (
    <ConfirmacionEnLinea
      etiqueta="Revocar acceso"
      pregunta="¿Revocar de forma permanente?"
      confirmar="Sí, revocar"
      onConfirmar={async () => {
        await esperar();
        toast.ok("Acceso revocado");
      }}
    />
  );
}

/** `onConfirmar` devuelve el mensaje de error y la pregunta sigue en la fila. */
export function ConfirmacionConError() {
  return (
    <ConfirmacionEnLinea
      icon={TrashIcon}
      etiqueta="Eliminar carpeta"
      pregunta="¿Eliminar la carpeta?"
      confirmar="Sí, eliminar"
      onConfirmar={async () => {
        await esperar();
        return "La carpeta no está vacía.";
      }}
    />
  );
}
