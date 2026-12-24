### Added

- `EntradaMes` (`formularios/entrada-mes`): elige un mes y año (`YYYY-MM`) en una grilla de 12 meses, con `min`, `max` y `locale`; exporta el tipo `PropsEntradaMes` (#120).

### Changed

- `EntradaFechaBase` acepta `formatear` y `calendario` exporta `BOTON_MES`, para compartirlos con `EntradaMes` (`@internal`, ADR 0001). Si copiaste con la CLI, vuelve a copiar `entrada-fecha` y `calendario` junto con `entrada-mes`: `npx github:bacsystem/khipu-design-system add entrada-mes entrada-fecha calendario lib/calendario --force` (#120).
