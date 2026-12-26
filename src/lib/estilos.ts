/**
 * Recetas de clases compartidas (evita copiar la misma cadena en cada componente).
 *
 * Todos los controles miden lo mismo: `h-control` (32 px), la altura única de docs/design-system.md §4. Un botón, un input,
 * un select, un filtro o una acción de fila puestos lado a lado quedan alineados sin pensarlo. Nunca `cn(RECETA, "h-N")`:
 * sobrescribir la altura a mano es justo lo que hace que dos controles de la misma fila terminen midiendo distinto.
 *
 * Texto solo de la escala con nombre (§3): `text-etiqueta` 11.5, `text-control` 13, `text-cuerpo` 13, `text-titulo` 14.5, `text-titulo-pagina` 21, `text-metrica` 26;
 * en páginas de marketing, `TITULO_DISPLAY` (36→60) y `TITULO_DISPLAY_SECCION` (28→42).
 * Movimiento: `ease-salida` y `duration-(--duracion-*)`, los mismos valores que src/lib/movimiento.ts usa en Motion.
 */
import type { CSSProperties } from "react";

// ── Movimiento: una sola respuesta al pulsar y una sola entrada de contenido (docs/design-system.md «Movimiento») ──
// Todo va bajo `motion-safe:`: con «reducir movimiento» activado en el sistema no se anima nada.
/** Respuesta al pulsar un control: se hunde unos 0.7 px. */
export const PRESION = "motion-safe:active:scale-[0.98]";
/** Entrada de un bloque al aparecer (fundido + 8 px hacia arriba). Escalona con `style={{ "--i": n }}`: 40 ms por posición (el retraso vive en `--animate-entrada`). */
export const ENTRADA = "motion-safe:animate-entrada";
/** La posición `i` del bloque en la cascada de `ENTRADA`: `style={pasoEntrada(2)}`. */
export const pasoEntrada = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Foco de teclado de botones, enlaces y acciones: contorno de 2 px de `--ring` entero, separado 2 px del control (#260). `--ring` contra
 * `--background`, `--card`, `--popover`, `--secondary` y `--accent` pasa de 3:1 en las 20 combinaciones de paleta y tono (`check:contraste`); con
 * `/50` daba 2.71:1. Es un `outline` y no un `ring` (sombra) para que siga viéndose en modo de colores forzados, y su separación es transparente:
 * se ve la superficie que hay debajo, sea `card` o `background`. La misma geometría que `FOCO_CONTORNO` y `FOCO_ERROR_CAMPO`.
 */
export const FOCO = "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/**
 * Lo mismo hacia dentro (`-outline-offset-2`), para lo que va dentro de un contenedor que recorta (`overflow-x-auto` de pestañas y segmentos,
 * filas de una lista con scroll): con separación hacia fuera, el contorno se cortaría. `SEGMENTO_BASE` y `PESTANA_LINEA_BASE` lo llevan escrito.
 */
export const FOCO_INTERIOR = "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** Límite de una superficie o un control en colores forzados, donde `ring-*` y `shadow-*` se anulan (son `box-shadow`): un borde real de 1 px que pinta el sistema (`outline` queda para el foco y la opción resaltada). Fuera de ese modo no hace nada (#295, #296). Va aquí arriba porque las recetas de botón la interpolan. */
export const BORDE_FORZADO = "forced-colors:border forced-colors:border-solid";
/**
 * Foco sobre una superficie invertida (`bg-foreground`: la barra de selección de `TablaDatos`): contorno hacia dentro en `--background`, que
 * contrasta con la barra en claro y en oscuro (15:1 como mínimo; `check:contraste`, par `--background`/`--foreground`); `--ring` es del tema de la
 * página, no de la barra. Va hacia dentro porque la barra solo deja 4 px de relleno y 2 px entre acciones: separado hacia fuera, se montaría sobre el vecino.
 */
export const FOCO_INVERTIDO = "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-background";

/**
 * Objetivo táctil: con puntero grueso (dedo) amplía el área que acepta el toque a 44×44 px (`--spacing-objetivo-tactil`) con un
 * `::after` invisible centrado, sin cambiar el tamaño que se ve. Con mouse no hace nada. Va en botones de icono **sueltos** (cerrar,
 * «⋯», hamburguesa): en un grupo apretado el halo taparía al vecino. Trae `relative`; ponla primera en `cn` para que un `absolute`
 * propio la pise.
 */
export const OBJETIVO_TACTIL =
  "relative pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-full pointer-coarse:after:min-h-objetivo-tactil pointer-coarse:after:min-w-objetivo-tactil pointer-coarse:after:-translate-x-1/2 pointer-coarse:after:-translate-y-1/2";

const TRANSICION_CONTROL = "transition-[color,background-color,border-color,box-shadow,transform] duration-(--duracion-rapida) ease-salida";
/** Atenuado y cursor de un control con el atributo `disabled`. No cubre `aria-disabled`: quien lo use para conservar el foco define su propio aspecto (#346). */
export const DESHABILITADO = "disabled:cursor-not-allowed disabled:opacity-60";

// ── Acciones de página: top bar, barra de filtros, acciones sueltas en tarjetas, alertas o estados vacíos ──
// La principal es casi negra (primary) en claro y casi blanca en oscuro: el color de la paleta vive en superficies, no en botones.
export const ACCION_PRINCIPAL = `inline-flex h-control items-center gap-1.5 rounded-full bg-primary px-4 text-control font-semibold whitespace-nowrap text-primary-foreground shadow-xs ${TRANSICION_CONTROL} not-disabled:hover:bg-primary/85 ${FOCO} ${PRESION} ${DESHABILITADO}`;
/**
 * Acción flotante redonda (la de `BarraInferior`): 56 px, un solo icono. Es la única receta de acción **sin** `h-control` a propósito (no forma fila con
 * otros controles): con `ACCION_PRINCIPAL` + `size-14`, en Tailwind v4 gana `h-control` y el botón mide 56×34 en vez de un círculo.
 */
export const ACCION_FLOTANTE = `inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ${TRANSICION_CONTROL} not-disabled:hover:bg-primary/85 ${FOCO} ${PRESION} ${DESHABILITADO}`;
export const ACCION_SECUNDARIA = `inline-flex h-control items-center gap-1.5 rounded-full bg-card px-3.5 text-control font-medium whitespace-nowrap text-foreground ring-1 ring-border ${BORDE_FORZADO} ${TRANSICION_CONTROL} not-disabled:hover:bg-secondary ${FOCO} ${PRESION} ${DESHABILITADO}`;
// Select, buscador y refrescar de una barra de filtros: la misma altura que las acciones de arriba.
export const CONTROL_FILTRO = `h-control rounded-full border border-border bg-card text-control font-medium text-foreground ${FOCO}`;
/**
 * Fila que se desplaza en horizontal cuando su contenido no entra, sin barra a la vista (pestañas, segmentos): `Tabs` (línea y segmentado) y `TabsRuta`.
 * `overscroll-x-contain` evita que el desplazamiento al llegar al borde arrastre la página; `scroll-px-1` deja un margen al llevar el foco a la pestaña
 * de un extremo (sin él, el anillo de la última queda a ras del borde).
 */
export const DESPLAZABLE_X = "max-w-full overflow-x-auto overscroll-x-contain scroll-px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
// Control segmentado de una barra de filtros (Tabs `estilo="segmentado"`, `TabsRuta`, o vistas que son enlaces): una sola fila de 34 px (segmentos de h-7 + 3 px de
// relleno arriba y abajo; `min-h-control` es el suelo, 32 px). Nunca se parte en filas: si los segmentos no entran, la caja se desplaza en horizontal (`DESPLAZABLE_X`).
export const SEGMENTADO = `inline-flex min-h-control w-fit flex-nowrap items-center gap-0.5 rounded-full bg-secondary p-[3px] ${DESPLAZABLE_X}`;
/**
 * Segmento sin fondo de activo: para `Tabs`, que pinta el activo con un indicador que se desliza. El foco es **hacia dentro** (`FOCO_INTERIOR`):
 * la caja segmentada de `Tabs` y `TabsRuta` se desplaza en horizontal (`overflow-x-auto`) y recorta también en vertical.
 * En colores forzados el foco entra 3 px más, para no fundirse con el borde de 2 px (`SELECCION_FORZADA`) del segmento activo (#296).
 */
export const SEGMENTO_BASE =
  "relative inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-control font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--duracion-rapida) ease-salida outline-none not-disabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring forced-colors:focus-visible:-outline-offset-5 disabled:cursor-not-allowed disabled:opacity-50 data-active:text-foreground aria-[current=page]:text-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
// El segmento activo se marca con `data-active` (base-ui) o con `aria-current="page"` (un enlace a la vista actual).
// En oscuro el activo usa `input` (blanco translúcido): `card` es más oscuro que `secondary` y el activo se hundiría.
export const SEGMENTO = `${SEGMENTO_BASE} data-active:bg-card data-active:shadow-sm dark:data-active:bg-input aria-[current=page]:bg-card aria-[current=page]:shadow-sm dark:aria-[current=page]:bg-input`;

/**
 * Pestaña subrayada (`Tabs estilo="linea"` y `TabsRuta`): base común, sin el estado activo ni el subrayado, que añade cada uno (`data-active:` o
 * `aria-[current=page]:`). `h-10` fijo para que un contador no cambie la altura de la fila. El foco es **hacia dentro** (`FOCO_INTERIOR`):
 * la fila es `overflow-x-auto` y recorta también en vertical, y un anillo con separación se cortaría.
 */
export const PESTANA_LINEA_BASE =
  "inline-flex h-10 items-center gap-1.5 px-1 text-control font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--duracion-rapida) ease-salida outline-none not-disabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
/** Contador de una pestaña (`Tabs`, `TabsRuta`): cada una le añade su estado activo. */
export const CONTADOR_PESTANA = "rounded-full bg-secondary px-1.5 py-px text-etiqueta font-semibold text-muted-foreground tabular-nums";

// ── Formularios: el campo y su CTA ──
/** Foco de un campo en colores forzados: el sistema anula el borde de acento y el halo (`box-shadow`); el contorno lo pinta él con su color (#273). */
export const FOCO_FORZADO = "forced-colors:focus:outline-2 forced-colors:focus:outline-solid";
/** Foco de un campo: borde y anillo del acento de la paleta (en claro, el texto del acento para que el borde llegue a 3:1). `CAMPO_BASE` (de la que se compone `CAMPO`) y `SELECT_NATIVO` lo llevan escrito (las recetas de control van en texto plano: las revisa verificar-alturas). */
export const FOCO_CAMPO = `focus:border-acento-texto focus:ring-3 focus:ring-acento/55 dark:focus:border-acento dark:focus:ring-acento/25 ${FOCO_FORZADO}`;
/** Lo mismo que `FOCO_FORZADO` con `focus-visible` (disparadores de select, `ui/Input`, botones dentro de un campo). */
export const FOCO_FORZADO_VISIBLE = "forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-solid";
/** Lo mismo con `focus-visible` (controles que reciben foco al hacer clic, como el disparador de un select). */
export const FOCO_CAMPO_VISIBLE = `focus-visible:border-acento-texto focus-visible:ring-3 focus-visible:ring-acento/55 dark:focus-visible:border-acento dark:focus-visible:ring-acento/25 ${FOCO_FORZADO_VISIBLE}`;
/** Opción resaltada de una lista con foco itinerante (`data-highlighted`): en colores forzados el fondo se anula; el resaltado es un contorno hacia dentro (#273; la misma de `Menu`, #278). */
export const OPCION_FORZADA = "forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:outline-solid forced-colors:data-highlighted:-outline-offset-2";
/** Elegido o activo en colores forzados, donde su fondo se anula: borde continuo de 2 px (`outline` queda para el foco). Fuera de ese modo no hace nada (#298). */
export const SELECCION_FORZADA = "forced-colors:border-2 forced-colors:border-solid";
/** Dentro de un rango sin ser extremo, en colores forzados, donde su fondo se anula: borde punteado de 1 px, distinto de `SELECCION_FORZADA`. Fuera de ese modo no hace nada (#298). */
export const TRAMO_FORZADO = "forced-colors:border forced-colors:border-dashed";
/** Hoy o el período actual en colores forzados, donde su color se anula: subrayado, que se combina con `SELECCION_FORZADA` y `TRAMO_FORZADO`. Fuera de ese modo no hace nada (#298). */
export const ACTUAL_FORZADO = "forced-colors:underline forced-colors:underline-offset-4";
/** Foco de teclado de un campo con error: contorno de `--ring` separado 2 px del borde rojo (el rojo y el acento no llegan a 3:1 pegados; con la superficie entre medias, sí). `CAMPO_BASE`, `ERROR_CAMPO` y `SELECT_NATIVO` lo llevan escrito. */
export const FOCO_ERROR_CAMPO =
  "aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring";
/** Campo con error (`aria-invalid`): borde y anillo rojo tenue, iguales con y sin foco; el foco lo marca `FOCO_ERROR_CAMPO`. */
export const ERROR_CAMPO =
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 dark:aria-invalid:focus-visible:border-destructive dark:aria-invalid:focus-visible:ring-destructive/15 aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring";
/** Foco de teclado de un control que no es un campo (casilla, radio, interruptor, botones del calendario): contorno de 2 px de `--ring`, separado 2 px (llega a 3:1 en claro y en oscuro). Con `outline-none` en el control, `outline-solid` es obligatorio. `CASILLA` lo lleva escrito. */
export const FOCO_CONTORNO =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
/** Caja de una casilla (checkbox), sin etiqueta: `Casilla` (formularios) y la columna de selección de `TablaDatos`. Mide 18 px a propósito: va dentro de una fila con texto, no forma fila con otros controles. */
export const CASILLA =
  "flex size-[18px] shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-input bg-card transition-colors duration-(--duracion-rapida) ease-salida outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary";
// `text-campo` (16 px) hasta `md`: con menos, iOS Safari amplía la página al enfocar el campo.
/** Todo lo de `CAMPO` menos la altura: para un área de texto, que crece con `rows` o con su contenido y no forma fila con otros controles. Nunca para un control de una línea: esos usan `CAMPO`. */
export const CAMPO_BASE =
  `w-full cursor-text rounded-lg border border-input bg-card px-3 text-campo md:text-control text-foreground transition-[border-color,box-shadow] duration-(--duracion-rapida) ease-salida outline-none placeholder:text-texto-terciario focus:border-acento-texto focus:ring-3 focus:ring-acento/55 dark:focus:border-acento dark:focus:ring-acento/25 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 ${DESHABILITADO} dark:aria-invalid:focus:border-destructive dark:aria-invalid:focus:ring-destructive/15 aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring forced-colors:focus:outline-2 forced-colors:focus:outline-solid`;
export const CAMPO = `h-control ${CAMPO_BASE}`;
/** Caja de `GrupoEntrada`: el borde, el fondo y el anillo de `CAMPO`, pero en `focus-within` y leyendo el estado del control marcado con `data-grupo-control`. */
export const GRUPO_CAMPO =
  "flex h-control w-full min-w-0 items-stretch rounded-lg border border-input bg-card text-campo md:text-control text-foreground transition-[border-color,box-shadow] duration-(--duracion-rapida) ease-salida focus-within:border-acento-texto focus-within:ring-3 focus-within:ring-acento/55 dark:focus-within:border-acento dark:focus-within:ring-acento/25 has-[[data-grupo-control][aria-invalid=true]]:border-destructive has-[[data-grupo-control][aria-invalid=true]]:ring-3 has-[[data-grupo-control][aria-invalid=true]]:ring-destructive/15 focus-within:has-[[data-grupo-control][aria-invalid=true]]:border-destructive focus-within:has-[[data-grupo-control][aria-invalid=true]]:ring-destructive/15 has-[[data-grupo-control]:disabled]:cursor-not-allowed has-[[data-grupo-control]:disabled]:opacity-60 has-[[data-grupo-control][aria-invalid=true]:focus-visible]:outline-2 has-[[data-grupo-control][aria-invalid=true]:focus-visible]:outline-solid has-[[data-grupo-control][aria-invalid=true]:focus-visible]:outline-offset-2 has-[[data-grupo-control][aria-invalid=true]:focus-visible]:outline-ring forced-colors:has-[[data-grupo-control]:focus]:outline-2 forced-colors:has-[[data-grupo-control]:focus]:outline-solid";
/** El `<input>` dentro de `GrupoEntrada`: sin borde, sin anillo y sin altura (se estira con `items-stretch` del grupo). */
export const CAMPO_EN_GRUPO =
  "min-w-0 flex-1 cursor-text bg-transparent px-3 text-campo md:text-control text-foreground outline-none placeholder:text-texto-terciario disabled:cursor-not-allowed";
/** @deprecated Desde 0.2.0 todos los campos miden lo mismo: usa `CAMPO`. Se conserva para no romper imports. */
export const CAMPO_FILTRO = CAMPO;
export const ETIQUETA_CAMPO = "text-etiqueta font-medium text-foreground";
export const AYUDA_CAMPO = "text-etiqueta text-muted-foreground";
/** @deprecated Desde 0.5.7 usa `SelectCampo` (`formularios/select-campo`): el `<select>` nativo lo dibuja el sistema operativo y no sigue la plantilla. Se conserva para no romper imports. */
export const SELECT_NATIVO =
  `h-control rounded-lg border border-input bg-card px-2.5 text-campo md:text-control text-foreground transition-[border-color,box-shadow] duration-(--duracion-rapida) ease-salida outline-none focus:border-acento-texto focus:ring-3 focus:ring-acento/55 dark:focus:border-acento dark:focus:ring-acento/25 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/15 ${DESHABILITADO} dark:aria-invalid:focus:border-destructive dark:aria-invalid:focus:ring-destructive/15 aria-invalid:focus-visible:outline-2 aria-invalid:focus-visible:outline-solid aria-invalid:focus-visible:outline-offset-2 aria-invalid:focus-visible:outline-ring forced-colors:focus:outline-2 forced-colors:focus:outline-solid`;

// Un deshabilitado NO lleva pointer-events-none (igual que ui/button.tsx): con él `cursor-not-allowed` nunca se vería y el navegador no mostraría su `title`, que es donde el portal dice por qué
// está bloqueado. Un enlace con `aria-disabled` sí lo lleva (no tiene `:disabled`).
export const BOTON_PRIMARIO = `inline-flex h-control items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-control font-semibold text-primary-foreground shadow-xs ${TRANSICION_CONTROL} not-disabled:hover:bg-primary/85 ${FOCO} ${PRESION} ${DESHABILITADO}`;
export const BOTON_SECUNDARIO = `inline-flex h-control items-center justify-center gap-1.5 rounded-full bg-card px-4 text-control font-medium text-foreground ring-1 ring-border ${BORDE_FORZADO} ${TRANSICION_CONTROL} not-disabled:hover:bg-secondary ${FOCO} ${PRESION} ${DESHABILITADO}`;
export const BOTON_DESTRUCTIVO = `inline-flex h-control items-center justify-center gap-1.5 rounded-full bg-destructive px-4 text-control font-semibold text-destructive-foreground shadow-xs ${TRANSICION_CONTROL} not-disabled:hover:bg-destructive/90 ${FOCO} ${PRESION} ${DESHABILITADO}`;

// El pie de diálogo, PanelLateral, TarjetaPaso y Drawer ya no tiene una altura propia: usa los mismos botones.
/** @deprecated Desde 0.2.0 es igual a `BOTON_PRIMARIO`. Se conserva para no romper imports. */
export const BOTON_PRIMARIO_PIE = BOTON_PRIMARIO;
/** @deprecated Desde 0.2.0 es igual a `BOTON_SECUNDARIO`. Se conserva para no romper imports. */
export const BOTON_SECUNDARIO_PIE = BOTON_SECUNDARIO;
/** @deprecated Desde 0.2.0 es igual a `BOTON_DESTRUCTIVO`. Se conserva para no romper imports. */
export const BOTON_DESTRUCTIVO_PIE = BOTON_DESTRUCTIVO;

// ── Rótulos: encabezados de tabla y de grupo del menú. Las únicas mayúsculas del kit (verificar-tipografia lo permite solo aquí). ──
export const ROTULO = "text-etiqueta font-semibold uppercase tracking-[0.04em] text-texto-terciario";

// ── Tablas ──
// Acciones de la barra que aparece al seleccionar filas en `TablaDatos` (barra oscura: `foreground` de fondo).
/** Botón de acción masiva: píldora clara sobre la barra oscura de selección. */
export const ACCION_MASIVA = `inline-flex h-control items-center gap-1.5 rounded-full px-3 text-control font-medium whitespace-nowrap text-background/90 ${TRANSICION_CONTROL} not-disabled:hover:bg-background/12 not-disabled:hover:text-background ${FOCO_INVERTIDO} ${DESHABILITADO}`;
/** Acción masiva destructiva (anular, eliminar). La barra invierte el tema (oscura en claro, clara en oscuro), así que el rojo
 * también: rosa claro sobre la barra oscura (9.2:1) y rojo oscuro sobre la clara (6.2:1). Hex a propósito: no hay token invertido. */
export const ACCION_MASIVA_PELIGRO = `inline-flex h-control items-center gap-1.5 rounded-full px-3 text-control font-medium whitespace-nowrap text-[#ff9fb0] ${TRANSICION_CONTROL} not-disabled:hover:bg-[#ff9fb0]/15 ${FOCO_INVERTIDO} dark:text-[#a3263c] dark:not-disabled:hover:bg-[#a3263c]/10 ${DESHABILITADO}`;

// Celda de cabecera de la tabla estándar (`TableHead`). `patrones/pie-tabla` la re-exporta para no romper a quien la importa desde allí.
export const CABECERA_TABLA = `h-auto px-3 pt-2.5 pb-1 ${ROTULO}`;

// ── Tarjetas y secciones ──
// Sin borde ni sombra en claro (la separación la da el lienzo gris); en oscuro, borde fino, brillo arriba y un degradado leve.
export const TARJETA =
  "rounded-xl border border-borde-tarjeta bg-card shadow-tarjeta dark:bg-[linear-gradient(180deg,color-mix(in_srgb,#fff_2.5%,var(--card)),var(--card)_120px)]";
/**
 * Tarjeta que se eleva 2 px al pasar el mouse (métricas). Con «reducir movimiento» solo cambia la sombra.
 * Mientras está elevada, un `::before` transparente detrás del contenido cubre la huella en reposo (el borde de 1 px más los 2 px
 * que la tarjeta deja libres abajo, con esquinas rectas): con el cursor en el borde inferior la tarjeta no pierde el hover al subir
 * ni vuelve a bajar en bucle (#319). El `translate` hace de bloque contenedor y de contexto de apilamiento, así el `-z-1` queda dentro
 * de la tarjeta sin pedirle `relative` a quien la usa. La banda sale del mismo valor que la elevación (`--spacing` × 0.5, que crece con
 * el tamaño de letra del navegador), no de una cifra fija. No le pongas `overflow-hidden` a una tarjeta elevable: recorta la banda y la
 * vibración vuelve; si el contenido necesita recortarse, recórtalo en un hijo.
 */
export const TARJETA_ELEVABLE = `${TARJETA} transition-[transform,box-shadow,border-color] duration-(--duracion-media) ease-salida hover:shadow-elevada motion-safe:hover:-translate-y-0.5 motion-safe:hover:before:absolute motion-safe:hover:before:-inset-x-px motion-safe:hover:before:-top-px motion-safe:hover:before:-bottom-[calc(1px+var(--spacing)*0.5)] motion-safe:hover:before:-z-1 motion-safe:hover:before:content-['']`;
/** Contenedor de una página (lista o detalle): el ancho máximo del contenido y la separación entre bloques del §4. Todas las páginas lo usan, así ningún detalle queda más angosto o más suelto que otro. */
export const CONTENEDOR_PAGINA = "mx-auto flex w-full max-w-[1520px] min-w-0 flex-col gap-3";
export const TITULO_SECCION = "flex items-center gap-1.5 text-etiqueta font-medium text-muted-foreground";

// ── Títulos display: solo en páginas de marketing (landing, registro público), nunca dentro de la app (§3 «Escala display») ──
// El tamaño, el interlineado, el peso y el tracking viven en el token (`text-display*`, fluido con `clamp`); el color lo pone la página.
// A 36 px una palabra larga del castellano («Interoperabilidad») no cabe en 320 px. `wrap-anywhere` (`overflow-wrap: anywhere`) la corta en
// cualquier idioma y, a diferencia de `wrap-break-word`, también reduce el ancho mínimo del título dentro de un grid o un flex, así que
// no se sale de la ventana. `hyphens-auto` solo añade el guion, y solo si el documento declara un `lang` cuyas reglas conoce el navegador.
/** Título principal de una landing (el `h1` del hero): 36 px en un móvil, 60 px desde unos 1027 px, 800. */
export const TITULO_DISPLAY = "font-heading text-display wrap-anywhere hyphens-auto";
/** Título de una sección de landing (`h2`): 28 px en un móvil, 42 px desde unos 1025 px, 700; `text-balance` reparte las líneas. */
export const TITULO_DISPLAY_SECCION = "font-heading text-display-seccion text-balance wrap-anywhere hyphens-auto";
export const ETIQUETA_DATO = "block text-etiqueta font-medium text-muted-foreground";

// Entrada/salida de cualquier popup posicionado contra un disparador (Select, Combobox, Popover, HoverCard…).
export const ANIMACION_POPUP =
  "origin-(--transform-origin) duration-(--duracion-rapida) ease-salida data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-left-1 data-[side=inline-start]:slide-in-from-right-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

// Panel de sugerencias/opciones de un combobox de búsqueda (Combobox, Autocomplete).
export const POPUP_LISTA = `max-h-72 w-(--anchor-width) min-w-56 overflow-y-auto rounded-xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-border outline-none ${BORDE_FORZADO}`;
/**
 * Tono del contador de una pestaña, con el vocabulario de estado del kit (`PillEstado`, `Chip`): `ok`, `aviso`, `error` (rojo), `info` (azul informativo),
 * `acento` (el acento de la paleta del usuario) o `neutro` (por defecto: gris, y con el acento en la pestaña activa).
 */
export type TonoContadorTab = "ok" | "aviso" | "error" | "info" | "acento" | "neutro";
const CONTADOR_TONO_ESTADO = {
  ok: "bg-success text-success-foreground",
  aviso: "bg-warning text-warning-foreground",
  error: "bg-destructive-suave text-destructive-texto",
  info: "bg-info text-info-foreground",
  acento: "bg-accent text-accent-foreground",
} as const;
/**
 * Clases de color del contador de una pestaña (`Tabs`, `TabsRuta`): el tono de estado pedido, o, sin tono / `neutro`, `neutroActivo` (cada componente
 * indica cómo detecta su pestaña activa: `in-data-active:` en `Tabs`, `group-aria-[current=page]:` en `TabsRuta`). Se añade a `CONTADOR_PESTANA`.
 */
export const colorContadorPestana = (tono: TonoContadorTab | undefined, neutroActivo: string): string =>
  tono === undefined || tono === "neutro" ? neutroActivo : CONTADOR_TONO_ESTADO[tono];
