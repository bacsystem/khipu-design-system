### Added

- `Autocomplete`, `StepperNumerico`, `Deslizador`, `Interruptor`, `GrupoOpciones`, `ZonaArchivos`, `Buscador` y `EntradaRangoFechas` aceptan `invalido` y `describidoPor`; `Deslizador` y `GrupoOpciones`, además, `id`.
- La etiqueta de `Campo` lleva `id="<id>-etiqueta"`, para nombrar con ella lo que no puede recibir `<label for>`.

### Changed

- **Dentro de un `Campo` con el mismo `id`, esos controles ahora anuncian su error o su ayuda al lector de pantalla y se marcan en rojo** (antes no decían nada). `GrupoOpciones`, `EntradaRangoFechas` (como grupo) y `Deslizador` pasan además a nombrarse con la etiqueta del `Campo`. Si ya enlazabas el mensaje a mano, `describidoPor` se suma e `invalido={false}` quita la marca. Con la CLI, vuelve a copiar `campo`, `autocomplete`, `stepper-numerico`, `deslizador`, `casilla`, `opciones`, `zona-archivos`, `buscador` y `entrada-rango-fechas` (`npx github:bacsystem/khipu-design-system add <nombre> --force`).
- `Deslizador`: `etiqueta` es opcional cuando lo nombra un `Campo`. El tipo exige `etiqueta` o `id`, y en desarrollo avisa en consola si se queda sin nombre.
