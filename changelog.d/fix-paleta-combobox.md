### Fixed

- `Paleta` (⌘K) sigue el patrón combobox: el lector de pantalla recibe la opción activa al moverse con las flechas (con el nombre de su grupo), la lista la mantiene a la vista y «Sin resultados» se anuncia. Con la CLI, vuelve a copiar con `--force` `navegacion/paleta` (#293).

### Changed

- **`Paleta` cambia su recorrido con el teclado y su marcado:** las opciones salen del orden de Tab y el foco se queda en el buscador; se eligen con ↓, ↑ y Enter. El buscador pasa a ser `combobox` y las opciones dejan de ser `button` (una prueba o un estilo que los busque así debe cambiarlo). Vuelve a copiar `navegacion/paleta` (#293).
