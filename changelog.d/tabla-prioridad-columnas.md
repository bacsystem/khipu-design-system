### Added
- **Prioridad de columnas en `Table`** (`ui/table`): `TableHead` y `TableCell` aceptan `visibleDesde` (`"sm" | "md" | "lg" | "xl"`: 30, 40, 50 o 60rem de tabla) para ocultar una columna secundaria cuando la tabla es más angosta, medido por container query sobre el contenedor de la tabla y no por la ventana. `DatoPlegado` repite un dato de una columna oculta dentro de otra celda solo mientras esa columna no se ve. Así un listado en una tablet o un teléfono deja a la vista la columna principal y la de acciones en vez de desplazarse de lado.

### Changed
- **El contenedor de `Table` (`data-slot="table-container"`) es un container query (`@container/tabla`, `container-type: inline-size`)**: ya no toma su ancho del contenido. Dentro de un bloque con ancho propio (tarjeta, columna) no cambia nada; dentro de uno que se ajusta a su contenido (`w-fit`, `inline-block`) dale un ancho.
