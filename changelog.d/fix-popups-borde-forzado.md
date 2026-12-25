### Added

- `BORDE_FORZADO` en `lib/estilos.ts`: un borde real de 1 px que solo existe en colores forzados, para las superficies cuyo límite es `ring-*` o una sombra (#295).

### Fixed

- Con el modo de colores forzados del sistema, los popups muestran su límite: `Select`, `Menu` y sus submenús, `Popover` (también el calendario de `EntradaFecha`), `HoverCard`, `Dialog`, `Sheet`, `Drawer`, las listas de `Combobox`, `Autocomplete` y `EntradaHora` y la etiqueta flotante de los gráficos (#295). Su borde era una sombra, que ese modo anula. Fuera de él no cambia nada. Vuelve a copiar `lib/estilos.ts`, `ui/select.tsx`, `ui/menu.tsx`, `ui/popover.tsx`, `ui/hover-card.tsx`, `ui/dialog.tsx`, `ui/sheet.tsx`, `ui/drawer.tsx` y `datos/grafico.tsx`.
