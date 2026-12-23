### Fixed
- `PaginationEllipsis` (`ui/pagination`) dejaba «Más páginas» dentro de un nodo `aria-hidden`: el lector de pantalla no lo anunciaba. Ahora solo el icono es decorativo y el texto se cambia con `etiqueta`. Para tenerlo con la CLI, re-copia `ui/pagination`.
