### Changed

- **El foco de las acciones masivas, los controles de filtro y el botón de ordenar es un contorno, no una sombra ni el del navegador** (#270): `ACCION_MASIVA`, `ACCION_MASIVA_PELIGRO` y el botón de quitar la selección de `TablaDatos` usan la receta nueva `FOCO_INVERTIDO` (contorno hacia dentro en `--background`, que también se ve en modo de colores forzados); `CONTROL_FILTRO` y el botón de ordenar llevan `FOCO`. El contorno base de `theme.css` pasa de `outline-ring/50` (2.71:1) a `outline-ring`. Vuelve a copiar `lib/estilos.ts`, `styles/theme.css` y `datos/tabla-datos.tsx`.
