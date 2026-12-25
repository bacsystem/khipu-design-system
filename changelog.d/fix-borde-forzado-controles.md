### Fixed

- Con el modo de colores forzados del sistema, los botones secundarios (`ACCION_SECUNDARIA`, `BOTON_SECUNDARIO` y `BOTON_SECUNDARIO_PIE`) muestran su borde: era una sombra, que ese modo anula, y quedaban como texto suelto (#296). En las pestañas segmentadas el foco se dibuja más adentro en ese modo. Fuera de él no cambia nada. Vuelve a copiar `lib/estilos.ts`.
