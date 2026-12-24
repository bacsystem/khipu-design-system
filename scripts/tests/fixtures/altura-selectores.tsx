// Fixture de `guard-altura-ampersand.test.mjs` (#265): las variantes que no empiezan por `&` y aun así hablan del propio control.
declare function cn(...clases: string[]): string;
declare function Button(props: { className?: string }): null;
declare const CAMPO: string;

export const data = cn(CAMPO, "data-[x]:h-10");
export const dataSinCorchetes = cn(CAMPO, "data-popup-open:h-10");
export const dataConValor = cn(CAMPO, "data-[estado='a_b']:md:h-10");
export const aria = cn(CAMPO, "aria-[expanded=true]:h-10");
export const ariaSinCorchetes = cn(CAMPO, "aria-invalid:size-10");
export const has = cn(CAMPO, "has-[>svg]:h-10");
export const grupo = cn(CAMPO, "group-data-[x]/item:h-10");
export const par = cn(CAMPO, "peer-has-[:checked]:h-10");
export const soporta = cn(CAMPO, "supports-[display:grid]:h-10");
export const dentro = cn(CAMPO, "[.foo_&]:h-10");
export const hermanoAnterior = cn(CAMPO, "[.peer~&:hover]:h-10");
export const consulta = cn(CAMPO, "[@media(hover:hover)]:h-10");
export const importante = cn(CAMPO, "data-[x]:!h-10");
// Sin `&`, Tailwind 4 compila la variante como `&:is(…)`: sigue siendo el control.
export const sinAmpersandClase = cn(CAMPO, "[.activo]:h-9");
export const sinAmpersandEstado = cn(CAMPO, "[:hover]:h-9");
export const sinAmpersandAtributo = cn(CAMPO, "[[data-x]]:md:h-9");
export const enComponente = <Button className="aria-[pressed=true]:h-10" />;

export const hijos = cn(CAMPO, "*:h-7 **:data-[slot=x]:h-7 *:[.x]:h-7");
export const iconos = cn(CAMPO, "[&_svg]:!size-4 [&_svg]:size-4! data-[x]:[&_svg]:size-4 [&_svg]:data-[x]:size-4 [&[data-x='a']_svg]:size-4");
export const otroSujeto = cn(CAMPO, "[.foo_&_svg]:h-4 [&_.a]:h-4 [.a_&::after]:h-1 [.a_&>span]:h-4 [p:has(+&)]:h-4 [_>span]:h-4 [>span]:h-4 [+p]:h-4 [~p]:h-4 [::after]:h-1");
export const crece = cn(CAMPO, "data-[x]:h-auto aria-invalid:h-control [.foo_&]:!h-auto");
