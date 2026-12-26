### Fixed

- Las tarjetas elevables (`TARJETA_ELEVABLE`, usada por `Metrica`, `Kpi`, `TarjetaMetrica` y `TarjetaEnlace`) ya no vibran con el cursor quieto en su borde inferior. Al subir 2 px se apartaban del puntero, perdían el hover, bajaban y volvían a subir en bucle (#319). Mientras está elevada, un `::before` transparente detrás del contenido cubre la huella que tenía en reposo. El aspecto no cambia, y con «reducir movimiento» todo sigue igual. Vuelve a copiar `lib/estilos.ts`.
