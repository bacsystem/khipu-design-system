// Fixture de `guard-altura-ampersand.test.mjs` (#262): una variante `[&…]:` sin combinador apunta al propio control.
declare function cn(...clases: string[]): string;
declare function Button(props: { className?: string }): null;
declare const CAMPO: string;

export const conPseudoclase = cn(CAMPO, "[&:hover]:h-10");
export const conClase = cn(CAMPO, "[&.activo]:h-10");
export const doble = cn(CAMPO, "[&&]:h-10");
export const conAtributo = cn(CAMPO, "[&[data-estado=abierto]]:size-10");
export const conParentesis = cn(CAMPO, "md:[&:has(>svg)]:h-10");
export const enLista = cn(CAMPO, "[&:hover,&:focus]:h-10");
export const enListaConEspacio = cn(CAMPO, "[&:hover,_&.activo]:h-10");
export const trasVarianteSuelta = cn(CAMPO, "[&[data-x=a_b]]:md:h-10");
export const enComponente = <Button className="[&:not([data-x])]:h-10" />;

export const icono = cn(CAMPO, "[&_svg]:size-4 [&>span]:h-4 [&~p]:h-4 [&+p]:h-4 [&_.icono]:size-4 [&>[data-slot=icono]]:h-4 [&~:last-child]:h-4");
export const iconoConEstado = cn(CAMPO, "[&:hover_svg]:size-4 [&.activo>span]:h-4 [&.activo_svg]:h-4 [&_svg]:[&:hover]:size-4 [&_svg]:hover:size-4 [&>span]:md:hover:h-4 [&::after]:hover:h-1 [&_svg]:[&]:size-4 [&+p]:md:h-4 [&~p]:md:h-4 [&:before]:hover:size-2 [&:after]:md:h-1");
export const pseudoelemento = cn(CAMPO, "[&::after]:h-0.5 [&:before]:size-2");
export const crece = <Button className="[&]:h-auto [&:hover]:h-auto [&&]:h-control" />;
