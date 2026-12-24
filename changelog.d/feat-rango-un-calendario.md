### Added

- `Calendario` admite `modo="rango"` (tramo pintado, dos meses desde `md` con `meses={2}`), `textos` y `focoInicial`; `EntradaRangoFechas` admite `min`, `max`, `locale`, `textosAtajos` y `textosCalendario`; `entrada-fecha` exporta el tipo `PropsEntradaFecha`; `isoHoy` de `lib/formato` queda obsoleta en favor de `hoyIso` de `lib/calendario` (#120).

### Changed

- **`EntradaRangoFechas` abre un calendario de rango:** cada una de las dos fechas muestra el tramo y deja elegir los dos extremos; el calendario ya no se corta en el otro extremo (desde «inicio», una fecha posterior a `hasta` la vacía). Desde `md`, el popover muestra dos meses y mide unos 600 px de ancho. Un atajo que se sale de `min`/`max` queda deshabilitado y lo explica en su `title`. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-rango-fechas entrada-fecha calendario formato --force` (#120).
