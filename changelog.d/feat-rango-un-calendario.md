### Added

- `Calendario` admite `modo="rango"` (tramo pintado, dos meses desde `md` con `meses={2}`), `textos` y `focoInicial`; `EntradaRangoFechas` admite `min`, `max`, `locale`, `textosAtajos` y `textosCalendario`; un atajo fuera de `min`/`max` queda deshabilitado y dice por qué (#120).

### Changed

- **`EntradaRangoFechas` abre un calendario de rango:** cada una de las dos fechas muestra el tramo y deja elegir los dos extremos; el calendario ya no se corta en el otro extremo (desde «inicio», una fecha posterior a `hasta` la vacía). Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-rango-fechas entrada-fecha calendario --force` (#120).
