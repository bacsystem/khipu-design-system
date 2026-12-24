### Fixed

- `SelectorContexto`: en colores forzados (Windows) la opción resaltada lleva un contorno; antes el fondo se anulaba y no se veía cuál era. Con la CLI, vuelve a copiar con `--force` `nav/selector-contexto` y `lib/estilos` (#273).
- `Paleta` (⌘K): en colores forzados la opción activa lleva un contorno. Con la CLI, vuelve a copiar con `--force` `navegacion/paleta` (#273).

### Changed

- **`Paleta` cambia cómo se marca la opción activa:** al llegar a una opción con Tab pasa a ser la activa y, mientras el foco está en la lista, el puntero no la cambia; pulsar una opción con el mouse ya no le quita el foco al buscador. Vuelve a copiar `navegacion/paleta` (#273).
