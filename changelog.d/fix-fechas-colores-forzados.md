### Added

- `lib/estilos`: recetas `SELECCION_FORZADA`, `TRAMO_FORZADO` y `ACTUAL_FORZADO` para marcar estados en colores forzados (#298).

### Fixed

- Con colores forzados, `Calendario` y `EntradaMes` distinguen el día o mes elegido (borde), el actual (subrayado) y los días intermedios de un rango (borde punteado); antes solo quedaba la negrita. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add calendario entrada-mes lib/estilos --force` (#298).
