### Fixed
- `Acordeon` y `Colapsable` con un panel abierto de entrada ya no dejan en consola el aviso de base-ui «CSS transitions and CSS animations both detected» con «reducir movimiento». La animación de altura no cambia. Con la CLI, re-copia `navegacion/acordeon` y `navegacion/colapsable` con `--force` (#162).
- El caret de `Acordeon` es decorativo y sale del árbol de accesibilidad (`aria-hidden`); el nombre del disparador no cambia (#162).
