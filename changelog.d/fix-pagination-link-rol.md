### Fixed
- `PaginationLink` con `href` (y `PaginationPrevious`/`PaginationNext`) se anunciaba como botón: ahora es un enlace. Como cualquier enlace, se activa con Enter y ya no con Espacio. Sin `href` sigue siendo un botón. Para tenerlo con la CLI, re-copia `ui/pagination`.
