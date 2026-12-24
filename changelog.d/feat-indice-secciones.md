### Added
- **`IndiceSecciones`** (`navegacion/indice-secciones`): índice de una página larga que marca la sección que se lee (`aria-current`), salta a ella pasándole el foco y respeta «reducir movimiento» (#127).

### Changed
- `Shell`: en las páginas que tienen un `IndiceSecciones`, `main` pasa a `overflow-x: visible` desde `md` para que el índice se quede pegado; el resto no cambia. Con la CLI, re-copia `nav/shell` con `--force` (#127).
