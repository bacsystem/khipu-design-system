### Added
- **`BotonCerrar`** (`ui/boton-cerrar`): la X de cerrar común, en 32 px (`tamano="default"`) o compacta (`"sm"`), con `etiqueta` y `heredarColor` (#124).
- `Alerta` se puede descartar con `onCerrar`; `etiquetaCerrar` traduce «Cerrar aviso».
- `ToastProvider` acepta `etiquetaCerrar` («Cerrar» por defecto): el nombre de la X de los avisos ya se puede traducir (#44).

### Changed
- **La X de cerrar es un solo componente y hay que volver a copiar estos archivos** con `khipu add … --force`: `ui/boton-cerrar` (nuevo), `ui/dialog`, `ui/sheet`, `ui/popover`, `navegacion/panel-lateral`, `feedback/toast`, `feedback/banner` y `feedback/alerta`. Ninguna X cambia de tamaño, color ni hover. Lo que sí cambia: en `Popover`, `Toast`, `Banner` y `PanelLateral` el foco con teclado pasa del contorno del navegador al anillo del kit; `Alerta` suma un `<div class="contents">` alrededor del texto y la acción (sin efecto en el diseño sin `onCerrar`, pero un selector como `[role=status] > div` lo nota); y en `DialogContent` y `SheetContent` el nombre de la X pasa de un texto oculto a `aria-label`: `getByRole("button", { name })` sigue igual, `getByText("Cerrar")` ya no la encuentra.
