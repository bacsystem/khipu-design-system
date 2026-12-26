import { Variante } from "@/app/_docs/pagina-componente";
import { Kbd } from "@/components/ui/kbd";
import { ACCION_SECUNDARIA } from "@/lib/estilos";

export function Demo() {
  return (
    <>
      <Variante titulo="Una tecla y combinaciones">
        <Kbd>Esc</Kbd>
        <Kbd>Enter</Kbd>
        <Kbd>⌘K</Kbd>
        <Kbd>Ctrl + S</Kbd>
      </Variante>
      <Variante titulo="Dentro de un texto y de un botón">
        <p className="self-center text-control text-muted-foreground">
          Pulsa <Kbd>Esc</Kbd> para cerrar.
        </p>
        <button type="button" className={ACCION_SECUNDARIA}>
          Buscar <Kbd>⌘K</Kbd>
        </button>
      </Variante>
    </>
  );
}
