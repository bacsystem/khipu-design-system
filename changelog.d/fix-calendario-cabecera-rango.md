### Fixed
- `Calendario` con `min`/`max` (y el de `EntradaFecha`): las flechas de la cabecera ya no llevan a un mes sin ningún día habilitado (quedan con `aria-disabled`), y un `valor` (o el día de hoy) fuera de rango abre en el límite más cercano, con un día enfocable. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add calendario lib/calendario --force`.
