### Changed

- **El área con scroll y los ítems de menú muestran el foco** (#270): el viewport de `ScrollArea` usa `FOCO_INTERIOR` en vez de no mostrar nada, y los ítems de `Menu` dibujan un contorno en modo de colores forzados, donde su resaltado de fondo desaparece. Vuelve a copiar `ui/scroll-area.tsx` y `ui/menu.tsx`.
