### Fixed

- El foco de teclado de `Casilla`, la casilla de `TablaDatos`, `Interruptor`, los radios de `GrupoOpciones`, las flechas y el botón «Hoy» de `Calendario` y la tarjeta tocable de `TablaDatos` en móvil era un anillo casi invisible en claro: ahora es un contorno opaco (receta nueva `FOCO_CONTORNO` en `lib/estilos`). `ui/input` con error muestra ese mismo contorno al enfocarlo. Para copiarlo con la CLI: `npx github:bacsystem/khipu-design-system add casilla opciones calendario tabla-datos input --force` (#210).
