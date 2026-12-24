### Fixed

- `Campo`: en una fila de formulario estirada por un vecino más alto, la etiqueta y el control se quedan arriba en vez de bajar. Si dependías del estirado, `className="content-stretch"` recupera el reparto anterior entre las filas; para que un control (un `AreaTexto` con `h-full`) llene la celda de verdad, usa `className="grid-rows-[auto_1fr]"`, o `grid-rows-[auto_1fr_auto]` si el campo tiene ayuda o error. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add campo --force`. (#190)
