### Added

- `FOCO_ERROR_CAMPO` en `lib/estilos`: el foco de teclado de un campo con error, para los controles propios que no usan `CAMPO`. (#197)

### Fixed
- Un campo con error no mostraba el foco en tema claro, y en oscuro perdía el borde rojo al enfocarlo. Ahora el rojo se mantiene siempre y el foco de teclado añade un contorno de 2 px en `--ring`, separado del borde. Los campos sin error no cambian. Como excepción, `Entrada` o `AreaTexto` con `invalido` y un `aria-invalid="grammar"` o `"spelling"` propio ya no pintan el borde rojo. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add lib/estilos entrada entrada-hora campo-codigo combobox --force`. (#197)
