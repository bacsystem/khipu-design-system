### Changed

- **`khipu-ds verificar` (grupo `alturas`) y `check:alturas` marcan también la altura fija detrás de `data-*`, `aria-*`, `has-*`, `group-*`, `peer-*`, `supports-*`, `[@…]`, de un selector donde `&` es el sujeto (`[.foo_&]:h-10`) y de una variante arbitraria sin `&` (`[.activo]:h-10`, `[:hover]:h-10`)** (#265): antes pasaban sin aviso. Una app que hoy pasa y usa esas variantes sobre un control empezará a fallar. Quita la altura (todo control mide `h-control`), o déjala con `// alturas-ok` o en la baseline.

### Fixed

- `khipu-ds verificar` y `check:alturas` ya no marcan lo que no es la altura del control: `[&_svg]:!size-4` (con `!` delante) y `*:h-7` o `**:…:h-7` (los hijos) (#265). Si lo tenías en la baseline, la entrada queda sobrante y con `--estricto` sale con 1 («Entradas de baseline sin uso»): pasa una vez `--podar`.
