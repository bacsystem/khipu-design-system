### Fixed
- `ChipFlotante` (`patrones/chip-flotante`) con `pulso` y «reducir movimiento», montado ya en el cliente (al navegar, sin recargar), nace en su tamaño final en vez de escribir un primer estado encogido. El hook que ya usaban los gráficos pasa a `datos/nace-quieto` (interno, no es API). Con la CLI, re-copia con `--force` `patrones/chip-flotante`; `datos/nace-quieto` se copia solo (#196).
