### Changed

- **Tras quitar la fecha o el mes con la ✕ de un campo con etiqueta (`Campo` o un `<label htmlFor>` propio), el `placeholder` describe el disparador (`aria-describedby`):** el lector de pantalla oye que quedó vacío, además de la etiqueta. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-fecha --force` (#297).

### Fixed

- Al quitar la fecha o el mes con la ✕ (`EntradaFecha` con `limpiable`, la fecha de `EntradaFechaHora` y `EntradaMes`), el foco vuelve al disparador en vez de caer en `<body>`. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-fecha --force` (#297).
