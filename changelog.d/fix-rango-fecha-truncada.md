### Changed

- **Las fechas de `EntradaRangoFechas` son más anchas y ya no se recortan:** de 160 px pasan a 192 px por debajo de `md` y a 176 px desde `md`; una fila que antes daba para las dos justas puede pasarlas a dos líneas. En `EntradaFechaHora` la hora baja de línea cuando a la fecha le quedarían menos de esos anchos. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-rango-fechas entrada-fecha-hora --force` (#281).
