### Fixed

- `ConfirmacionEnLinea` ya no deja caer el foco en el `body`: al abrir va a «Cancelar» (la pregunta se lee con el botón), al cancelar o terminar bien vuelve al disparador y con error se queda en el botón de confirmar, con el error anunciado. Con la CLI, vuelve a copiar con `--force` `patrones/confirmacion-en-linea` y `lib/foco-confirmacion` (#279).

### Added

- `ConfirmacionEnLinea focoTrasConfirmar`: adónde va el foco cuando el consumidor desmonta el componente tras confirmar (#279).

### Changed

- **`ConfirmacionEnLinea` cambia su comportamiento y su marcado mientras confirma:** los botones pasan de `disabled` a `aria-disabled` (siguen recibiendo el foco y no repiten la acción), la pregunta los describe (`aria-describedby`), el error va en una región `role="alert"` siempre presente y el foco se mueve como se explica arriba. Una prueba que mire `disabled` o busque el error por su `<span>` debe cambiarlo. Archivos a volver a copiar: los de arriba (#279).
