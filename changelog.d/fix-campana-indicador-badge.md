### Changed

- La marca de sin leer de `CentroNotificaciones` la pinta `IndicadorBadge punto="metido"`, con el mismo aspecto y `data-sin-leer` en la marca. Cambia el HTML: la campana va dentro de un `<span data-slot="indicador-badge">`, así que un selector de hijo directo del botón (`button > svg`, `button > [data-sin-leer]`) deja de encontrarla. Con la CLI, vuelve a copiar `nav/centro-notificaciones` y `ui/indicador-badge` (#171).
