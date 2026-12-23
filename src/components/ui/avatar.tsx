"use client";

import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cn } from "@/lib/utils";

const TAMANOS = {
  xs: "size-5 text-etiqueta",
  sm: "size-6 text-etiqueta",
  default: "size-8 text-etiqueta",
  lg: "size-10 text-control",
  xl: "size-12 text-titulo",
} as const;

const TONOS = {
  primary: "bg-primary text-primary-foreground",
  secondary: "bg-secondary text-foreground/80",
  accent: "bg-accent text-primary",
} as const;

// Se distinguen por la forma y no solo por el color: pleno, anillo hueco y barra.
const ESTADOS = {
  "en-linea": "bg-success-foreground",
  ausente: "border-2 border-warning-foreground bg-card",
  ocupado: "bg-destructive after:h-0.5 after:w-1/2 after:rounded-full after:bg-destructive-foreground",
} as const;

const PUNTOS = { xs: "size-1.5", sm: "size-2", default: "size-2.5", lg: "size-3", xl: "size-3.5" } as const;

export type EstadoAvatar = keyof typeof ESTADOS;

const TEXTOS_ESTADO: Record<EstadoAvatar, string> = { "en-linea": "En línea", ausente: "Ausente", ocupado: "Ocupado" };

/** "Ana Torres" → "AT" (nombre y apellido); "ana@acme.pe" o "ana" → "AN" (2 primeras letras). */
export function iniciales(texto: string): string {
  const local = texto.includes("@") ? (texto.split("@")[0] ?? texto) : texto;
  const partes = local.trim().split(/\s+/);
  if (partes.length > 1 && partes[0] && partes[1]) return (partes[0][0]! + partes[1][0]!).toUpperCase();
  return local.slice(0, 2).toUpperCase();
}

/**
 * Avatar de usuario/empresa (`base-ui/avatar`): muestra `src` si carga, iniciales de `nombre` si no hay imagen o falla.
 * `rounded-full` fijo, como marca la convención de radios del kit (§4). `MenuUsuario` lo usa con el color del acento
 * (para mostrar la foto de la cuenta); para el chip compacto de `SelectorContexto` sigue valiendo su patrón ad hoc.
 *
 * `estado` pone un punto abajo a la derecha y lo dice en texto para el lector de pantalla («En línea»). Con `estado` el avatar va dentro de
 * un contenedor propio y `className` sigue cayendo en el avatar. Un control con `aria-label` que lo envuelva tapa ese texto: inclúyelo en la etiqueta.
 * **Fija `estado` desde el primer render:** pasar de sin estado a con estado (o al revés) vuelve a montar el avatar, y la foto se recarga con las
 * iniciales a la vista. Cambiar de un estado a otro no lo remonta.
 */
export function Avatar({
  nombre,
  src,
  tamano = "default",
  tono = "secondary",
  referrerPolicy,
  estado,
  textosEstado,
  className,
}: {
  /** Nombre o correo; da las iniciales de respaldo y el `alt` de la imagen. */
  nombre: string;
  src?: string | null;
  tamano?: keyof typeof TAMANOS;
  tono?: keyof typeof TONOS;
  /** `referrerPolicy` de la imagen (también de su carga de prueba): `"no-referrer"` para fotos de un proveedor externo, como las de Google. */
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  /** Presencia: en línea, ausente u ocupado. Sin ella no se pinta nada. */
  estado?: EstadoAvatar;
  /** Traducción del texto de cada estado. */
  textosEstado?: Partial<Record<EstadoAvatar, string>>;
  className?: string;
}) {
  const avatar = (
    <AvatarPrimitive.Root
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold select-none",
        TAMANOS[tamano],
        TONOS[tono],
        className,
      )}
    >
      {src ? <AvatarPrimitive.Image src={src} alt={nombre} referrerPolicy={referrerPolicy} className="size-full object-cover" /> : null}
      <AvatarPrimitive.Fallback className="flex items-center justify-center">{iniciales(nombre)}</AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
  if (!estado) return avatar;
  return (
    <span data-slot="avatar-con-estado" className="relative inline-flex shrink-0">
      {avatar}
      <span
        aria-hidden
        data-estado={estado}
        className={cn("absolute right-0 bottom-0 flex items-center justify-center rounded-full ring-2 ring-card", PUNTOS[tamano], ESTADOS[estado])}
      />
      <span className="sr-only">{textosEstado?.[estado] ?? TEXTOS_ESTADO[estado]}</span>
    </span>
  );
}

/** Fila de avatares superpuestos (asignados a un documento, participantes de un hilo). `max` recorta y suma "+N". */
export function AvatarGroup({
  nombres,
  max = 4,
  tamano = "sm",
  className,
}: {
  nombres: string[];
  max?: number;
  tamano?: keyof typeof TAMANOS;
  className?: string;
}) {
  const visibles = nombres.slice(0, max);
  const resto = nombres.length - visibles.length;
  return (
    <div className={cn("flex -space-x-2", className)}>
      {visibles.map((nombre, i) => (
        <Avatar key={`${nombre}-${i}`} nombre={nombre} tamano={tamano} tono={i % 2 === 0 ? "secondary" : "accent"} className="ring-2 ring-card" />
      ))}
      {resto > 0 ? (
        <div className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-bold text-muted-foreground ring-2 ring-card", TAMANOS[tamano])}>
          +{resto}
        </div>
      ) : null}
    </div>
  );
}
