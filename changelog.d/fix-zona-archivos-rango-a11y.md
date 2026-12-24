### Added

- `EntradaRangoFechas`: `etiquetaDesde` y `etiquetaHasta`. `EntradaFecha`: `etiqueta`, que se antepone al nombre accesible del disparador. (#237)

### Changed

- **El lector de pantalla anuncia otra cosa: las dos fechas de `EntradaRangoFechas` pasan a llamarse «Fecha de inicio: …» y «Fecha de fin: …», y `ZonaArchivos` con un archivo elegido, dentro de un `Campo`, es un grupo con el nombre de su etiqueta.** Con la CLI, vuelve a copiar `entrada-fecha`, `entrada-rango-fechas` y `zona-archivos` (`npx github:bacsystem/khipu-design-system add <nombre> --force`). (#237)

### Fixed

- `ZonaArchivos` vacía muestra el anillo de foco al llegar con el teclado, y con archivo ya no deja el `<label for>` sin destino. (#237)
