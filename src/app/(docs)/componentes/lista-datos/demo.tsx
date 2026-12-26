import { Variante } from "@/app/_docs/pagina-componente";
import { ListaDatos } from "@/components/datos/lista-datos";

const FICHA = [
  { etiqueta: "Cliente", valor: "Acme" },
  { etiqueta: "Código", valor: "CLI-0042", mono: true },
  { etiqueta: "Contacto", valor: "Ana Torres" },
  { etiqueta: "Identificador", valor: "y4M8jW8Xp278K1aM02q19KjvO3kAcme", mono: true },
];

export function Demo() {
  return (
    <>
      <Variante titulo="Una columna">
        <ListaDatos datos={FICHA} className="w-full" />
      </Variante>
      <Variante titulo="Dos columnas, cuando hay sitio">
        <ListaDatos columnas={2} datos={FICHA} className="w-full" />
      </Variante>
      <Variante titulo="En un contenedor angosto se apila">
        <ListaDatos datos={FICHA} className="w-full max-w-64" />
      </Variante>
    </>
  );
}
