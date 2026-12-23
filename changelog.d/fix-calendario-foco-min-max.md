### Fixed
- `Calendario` con `min`/`max` (y el de `EntradaFecha`): una tecla que iba más allá del límite cambiaba de mes sin mover el foco. Ahora flechas, Inicio/Fin y RePág/AvPág (también con Shift) se detienen en el primer o el último día habilitado. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add calendario lib/calendario --force`.
