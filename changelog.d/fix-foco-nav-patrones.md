### Changed

- **El foco de teclado de estos controles pasa del contorno del navegador al del kit** (`FOCO` o `FOCO_INTERIOR`): la marca (`LogoMarca`), los enlaces del sidebar y del índice de secciones, `ThemeToggle`, `BotonCopiar`, el código y el `Segmentado` de `BloqueCodigo`, el buscador y las opciones de `Paleta` (antes no mostraban nada) y los toasts con su botón de acción y su zona (F6). Sobre el código oscuro el contorno es del color del texto y va 4 px hacia dentro. El buscador de `Paleta` gana esquinas redondeadas y 8 px de margen interior, y al autoenfocarse muestra el contorno. Con la CLI, vuelve a copiar con `--force`: `nav/logo`, `nav/sidebar-nav`, `nav/theme-toggle`, `navegacion/indice-secciones`, `navegacion/paleta`, `patrones/boton-copiar`, `patrones/bloque-codigo` y `feedback/toast` (#270).
- **La zona de avisos de `ToastProvider` se llama «Avisos» en lugar del «Notifications» en inglés de base-ui.** Una prueba que la busque por ese nombre debe actualizarlo (#270).

### Added

- `ToastProvider` acepta `etiqueta` para traducir el nombre de la zona de avisos (#270).
