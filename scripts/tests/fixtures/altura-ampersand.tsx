// Fixture de `guard-altura-ampersand.test.mjs` (#244): `[&]:` apunta al propio control, así que fijarle la altura es sobrescribirla.
declare function cn(...clases: string[]): string;
declare function Button(props: { className?: string }): null;
declare const CAMPO: string;
declare const CAMPO_BASE: string;
declare function AreaTexto(props: { className?: string }): null;

export const fija = cn(CAMPO, "[&]:h-40");
export const fijaConVariante = cn(CAMPO, "md:[&]:size-14");
export const enComponente = <Button className="[&]:h-10" />;

export const crece = cn(CAMPO, "[&]:h-auto");
export const mideIgual = cn(CAMPO, "[&]:h-control");
export const icono = cn(CAMPO, "[&_svg]:size-4 [&>svg]:h-4");
export const iconoEnComponente = <Button className="[&_svg]:size-4" />;
export const exenta = cn(CAMPO, "[&]:h-40"); // alturas-ok

// Un área de texto puede medir lo que quiera: `CAMPO_BASE` no lleva altura y `AreaTexto` no es un control de una línea.
export const base = cn(CAMPO_BASE, "h-40 [&]:h-40");
export const area = <AreaTexto className="h-40 [&]:h-40" />;
