### Fixed

- `AreaTexto` ignoraba `rows` (y un `className` con `h-*`): la altura de `CAMPO` la fijaba. Sin `rows` sigue midiendo 80 px. La receta nueva `CAMPO_BASE` (`lib/estilos`) es `CAMPO` sin altura. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add lib/estilos entrada --force`. (#244)
