### Fixed

- `SelectorContexto`: en colores forzados (Windows) la opción resaltada lleva un contorno; antes el fondo se anulaba y no se veía cuál era. Con la CLI, vuelve a copiar con `--force` `nav/selector-contexto` y `lib/estilos` (#273).
- `Paleta` (⌘K): en colores forzados la opción activa lleva un contorno. Al llegar a una opción con Tab pasa a ser la activa y, mientras el foco está en la lista, el mouse no la cambia, para que no haya dos marcadas. Con la CLI, vuelve a copiar con `--force` `navegacion/paleta` (#273).
