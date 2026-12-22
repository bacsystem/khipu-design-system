### Added
- **`SelectCampo multiple`** (`formularios/select-campo`): `valor` `string[]` y resumen traducible («3 seleccionados», `textoResumen`).
- **`Combobox multiple`** (`formularios/combobox`): chips quitables en una línea (`maxChipsVisibles`, por defecto 2, y «+N»), Retroceso quita el último, Escape cierra la lista sin vaciar la selección, `invalido`/`describidoPor` y el enlace con `Campo`. El modo simple no cambia. Con la CLI, vuelve a copiar `combobox` (arrastra `chip-quitable` y `lib/seleccion-multiple`).
- **`ChipQuitable`** (`formularios/chip-quitable`): chip de un valor con su botón para quitarlo.
