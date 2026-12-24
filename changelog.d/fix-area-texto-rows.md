### Fixed

- `AreaTexto` ignoraba `rows` (y un `className` con `h-*`): la altura de `CAMPO` la fijaba. Sin `rows` sigue midiendo 80 px. La receta nueva `CAMPO_BASE` (`lib/estilos`) es `CAMPO` sin altura. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add lib/estilos entrada --force`. (#244)

### Changed

- **`khipu-ds verificar` (grupo `alturas`) y `check:alturas` marcan `[&]:h-<fijo>` y `[&]:size-<fijo>` sobre un control** (#244): antes pasaban sin aviso. Una app que hoy pasa y usa ese modismo empezará a fallar. Quita la altura (todo control mide `h-control`; `[&]:h-auto` sigue permitido), o déjala con `// alturas-ok` o en la baseline.
