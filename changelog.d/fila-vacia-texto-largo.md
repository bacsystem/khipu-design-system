### Fixed
- **`FilaVacia`** (`patrones/pie-tabla`): el mensaje de una tabla vacía no bajaba de línea, porque heredaba el `whitespace-nowrap` de `TableCell`. En una tabla angosta, como la de un teléfono con la prioridad de columnas, un mensaje largo («Todavía no registraste clientes…») la hacía desplazarse de lado. Ahora el mensaje baja de línea.
