import { Variante } from "@/app/_docs/pagina-componente";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";

export function Demo() {
  return (
    <>
      <Variante titulo="Tamaños">
        {(["xs", "sm", "default", "lg", "xl"] as const).map((tamano) => (
          <Avatar key={tamano} nombre="Ana Torres" tamano={tamano} />
        ))}
      </Variante>
      <Variante titulo="Tonos">
        <Avatar nombre="Ana Torres" tono="secondary" />
        <Avatar nombre="Miguel Valencia" tono="accent" />
        <Avatar nombre="Rosa Quispe" tono="primary" />
      </Variante>
      <Variante titulo="Foto, y las iniciales si no carga">
        <Avatar nombre="Ana Torres" src="/demo/foto-cuenta.svg" tamano="lg" />
        <Avatar nombre="Miguel Valencia" src="/demo/foto-que-no-existe.svg" tamano="lg" />
        <Avatar nombre="luis@acme.example" tamano="lg" />
      </Variante>
      <Variante titulo="Estados">
        <Avatar nombre="Ana Torres" tamano="lg" estado="en-linea" />
        <Avatar nombre="Miguel Valencia" tamano="lg" estado="ausente" />
        <Avatar nombre="Luis Pérez" tamano="lg" estado="ocupado" />
      </Variante>
      <Variante titulo="Grupo">
        <AvatarGroup nombres={["Ana Torres", "Miguel Valencia", "Rosa Quispe", "Luis Pérez", "Elena Ríos"]} max={3} />
      </Variante>
    </>
  );
}
