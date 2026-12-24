### Changed

- `formularios/calendario` exporta `MARCA_ELEGIDA` y `MARCA_ACTUAL`, que usa `EntradaMes` (`@internal`, ADR 0001).

### Fixed

- Con colores forzados, `Calendario` y `EntradaMes` distinguen el día o mes elegido (borde), el actual (subrayado) y los días intermedios de un rango (borde punteado); antes solo quedaba la negrita. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add calendario entrada-mes --force` (#298).
