### Fixed

- Al quitar la fecha o el mes con la ✕ (`EntradaFecha` con `limpiable`, la fecha de `EntradaFechaHora` y `EntradaMes`), el foco vuelve al disparador en vez de caer en `<body>`, y desde entonces su `placeholder` lo describe para el lector de pantalla. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-fecha --force` (#297).
