### Changed

- **`khipu-ds add movimiento` ya no copia `components/movimiento` en silencio: falla (sale con 1, sin copiar nada) y pide la clave completa.** Usa `add components/movimiento` para el provider de movimiento o `add lib/movimiento` para las curvas y duraciones. Los demás nombres repetidos (`calendario`, `grupo-casillas`, `rail`) se comportan como antes, porque el componente ya trae su `lib/`. Nada que volver a copiar (#135).
- `khipu-ds list` muestra la clave completa de los nombres repetidos (#135).
