### Added
- **`BotonCerrar`** (`ui/boton-cerrar`): la X de cerrar común, en 32 px (`tamano="default"`) o compacta (`"sm"`), con `etiqueta` y `heredarColor` (#124).
- `Alerta` se puede descartar con `onCerrar`; `etiquetaCerrar` traduce «Cerrar aviso».
- `ToastProvider` acepta `etiquetaCerrar` («Cerrar» por defecto): el nombre de la X de los avisos ya se puede traducir (#44).

### Changed
- `Dialog`, `Sheet`, `Popover`, `PanelLateral`, `Toast` y `Banner` usan `BotonCerrar`; ninguna X cambia de tamaño. En `DialogContent` y `SheetContent` el nombre pasa de un texto oculto a `aria-label`: `getByRole("button", { name })` sigue igual, `getByText("Cerrar")` ya no lo encuentra. Con la CLI, `khipu add` copia `ui/boton-cerrar` al añadir cualquiera de ellos; para actualizar los que ya tenías, re-cópialos con `--force`.
