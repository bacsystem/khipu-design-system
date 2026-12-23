### Fixed
- `ChipFlotante` (`patrones/chip-flotante`) con `pulso` y «reducir movimiento» daba un error de hidratación y el chip se quedaba encogido (escala 0,7). Ahora el servidor y el cliente pintan lo mismo y el chip salta a su tamaño final. Para tenerlo con la CLI, re-copia `patrones/chip-flotante` (#183).
