### Changed

- **`khipu-ds add movimiento` ya no copia `components/movimiento` en silencio: falla (sale con 1, sin copiar nada) y pide la clave completa.** Usa `add components/movimiento` para el provider de movimiento o `add lib/movimiento` para las curvas y duraciones. Los demás nombres repetidos (`calendario`, `grupo-casillas`, `rail`) copian lo mismo que antes, porque el componente ya trae su `lib/`; lo que cambia es la salida: `list` y «Componentes resueltos» de `add` muestran los cuatro con su clave completa. Nada que volver a copiar (#135).

### Fixed

- `khipu-ds add` con un nombre como `constructor` responde «No se encontró» en vez de fallar con un stack trace (#135).
