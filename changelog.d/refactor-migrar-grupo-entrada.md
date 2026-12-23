### Changed
- `EntradaMonto`, `EntradaDecimal`, `Contrasena` y `Buscador variante="campo"` son ahora un `GrupoEntrada`: se ven igual y conservan sus props. Al enfocar el selector de moneda o el ojo se enciende además el borde de la caja, el control deshabilitado se atenúa entero y el botón de limpiar del `Buscador` es un `Button` `icon-xs`. Para volver a copiarlos: `npx github:bacsystem/khipu-design-system add entrada-monto entrada-decimal contrasena buscador entrada lib/estilos --force`.
- `Buscador variante="campo"`: el ancho lo da el contenedor; un `w-*` en `className` ya no lo cambia (`className` y las demás props siguen yendo al `<input>`).
- `Buscador variante="campo"` dentro de un `Campo` con el mismo `id` recibe ahora su error o su ayuda (`aria-invalid`, `aria-describedby`).
