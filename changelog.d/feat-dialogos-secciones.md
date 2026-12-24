### Added

- `CabeceraSeccion nivel={2 | 3 | 4}` elige el nivel del encabezado, para que una sección anidada baje a `h3` o `h4`. Sin la prop sigue siendo `h2` (#107).
- Patrón documentado para un `Formulario` dentro de un diálogo, con el pie fuera del formulario y el botón de enviar enlazado con `form` (#107).

### Fixed

- `PieDialogo`: cuando los botones no caben, pasan a otra línea en lugar de desbordar el diálogo en pantallas estrechas (#107).

Con el CLI, vuelve a copiar `patrones/cabecera-dialogo` y `patrones/cabecera-seccion`.
