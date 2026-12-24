### Changed

- **`khipu-ds verificar` (grupo `alturas`) y `check:alturas` marcan también `[&:hover]:h-<fijo>`, `[&.clase]:h-<fijo>`, `[&&]:h-<fijo>` y `[&[atributo]]:h-<fijo>` (y sus `size-`) sobre un control** (#262): antes pasaban sin aviso. Una app que hoy pasa y usa esas variantes empezará a fallar. Quita la altura (todo control mide `h-control`), o déjala con `// alturas-ok` o en la baseline. `[&_svg]`, `[&>…]` y los pseudo-elementos siguen permitidos.
