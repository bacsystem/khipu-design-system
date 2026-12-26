import { BellIcon, CaretDownIcon, CheckIcon, FolderIcon, MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { BloqueCodigo } from "@/components/patrones/bloque-codigo";
import { PESO_ICONO, PESO_ICONO_ACTIVO, PESO_ICONO_FUNCIONAL, type IconoComponente } from "@/lib/iconos";
import { PaginaGuia } from "@/app/_docs/pagina-guia";
import { Variante } from "@/app/_docs/pagina-componente";

const CODIGO = `import { FolderIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { PESO_ICONO, PESO_ICONO_FUNCIONAL } from "khipu-design-system/lib/iconos";

<div>
  <FolderIcon weight={PESO_ICONO} aria-hidden />
  <XIcon weight={PESO_ICONO_FUNCIONAL} aria-hidden />
</div>`;

const USOS: Array<{ titulo: string; peso: typeof PESO_ICONO; texto: string; iconos: IconoComponente[] }> = [
  { titulo: "Semánticos", peso: PESO_ICONO, texto: "Menú, encabezados, tarjetas, estados y avisos.", iconos: [FolderIcon, BellIcon] },
  { titulo: "Activos o destacados", peso: PESO_ICONO_ACTIVO, texto: "El ítem activo del menú, la métrica destacada o la pestaña activa.", iconos: [FolderIcon, BellIcon] },
  { titulo: "Funcionales", peso: PESO_ICONO_FUNCIONAL, texto: "Flechas, check, cerrar, lupa: un trazo que se lee a cualquier tamaño.", iconos: [CaretDownIcon, CheckIcon, XIcon, MagnifyingGlassIcon] },
];

export default function IconosPage() {
  return (
    <PaginaGuia slug="iconos" seccion="Iconos">
      {USOS.map(({ titulo, peso, texto, iconos }) => (
        <Variante key={titulo} titulo={titulo}>
          <p className="w-full text-control text-muted-foreground">
            {texto} Peso <code className="font-mono">{peso}</code>.
          </p>
          <div className="flex flex-wrap gap-4 text-foreground">
            {iconos.map((Icono, i) => (
              <Icono key={i} weight={peso} aria-hidden className="size-6" />
            ))}
          </div>
        </Variante>
      ))}
      <BloqueCodigo url="Código" codigo={CODIGO} />
    </PaginaGuia>
  );
}
