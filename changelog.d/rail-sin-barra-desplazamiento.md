### Fixed
- El sidebar plegado en rail (`Shell rail="auto"`) ya no muestra la barra de desplazamiento nativa, que le quitaba 15 px a la columna de 64 y descentraba los iconos: se oculta y una sombra en el borde avisa que quedan ítems arriba o abajo (utilidad `sombras-desplazamiento`). Expandido, la barra es fina.
- `SidebarNav` lleva el ítem activo a la vista al cargar, al cambiar de ruta y al plegar o desplegar el rail; con decenas de ítems, plegado quedaba debajo del borde.
- En el rail, una línea fina separa cada grupo del anterior, ya que los títulos de grupo se ocultan.
