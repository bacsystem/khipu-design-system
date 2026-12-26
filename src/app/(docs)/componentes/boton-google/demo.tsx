"use client";

import { Variante } from "@/app/_docs/pagina-componente";
import { toast } from "@/components/feedback/toast";
import { BotonGoogle } from "@/components/patrones/boton-google";

const avisar = () => toast.ok("Google respondió", "El ID token se manda al backend para verificarlo.");

export function Demo() {
  return (
    <>
      {/* El client id sale de una variable pública: sin ella se ve el estado «no configurado». */}
      <Variante titulo="Con el client id de esta demo">
        <BotonGoogle clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID} texto="continue_with" idioma="es" onCredencial={avisar} />
      </Variante>
      <Variante titulo="Sin configurar">
        <BotonGoogle clientId="" onCredencial={avisar} />
      </Variante>
      <Variante titulo="Textos traducidos">
        <BotonGoogle clientId="" onCredencial={avisar} textos={{ noDisponible: "Google unavailable", noConfigurado: "Google sign-in is not set up." }} />
      </Variante>
    </>
  );
}
