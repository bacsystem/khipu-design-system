### Fixed

- Con el modo de colores forzados del sistema, los campos (`CAMPO`, `AreaTexto`, `SELECT_NATIVO`, `GrupoEntrada`, el disparador de `Select` y `ui/Input`) muestran un contorno al recibir el foco: el borde de acento y el halo desaparecían (#273). Fuera de ese modo no cambia nada. Vuelve a copiar `lib/estilos.ts`, `ui/input.tsx` y `ui/menu.tsx`.
