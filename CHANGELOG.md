# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<!-- Los cambios por publicar viven en changelog.d/ (un fragmento por PR); el PR de release los junta aquí con
     `node scripts/changelog.mjs release`. No hay sección [Unreleased]: ver CONTRIBUTING.md. -->

## [0.19.0] - 2026-12-26

### Added
- `CabeceraPagina` acepta `nivel` (1 a 6, por defecto 1) para elegir el encabezado del título sin cambiar su aspecto, y así no repetir el `h1` de la página (#338). Vuelve a copiar `patrones/cabecera-pagina`.
- `BORDE_FORZADO` en `lib/estilos.ts`: un borde real de 1 px que solo existe en colores forzados, para las superficies cuyo límite es `ring-*` o una sombra (#295).
- **`DESHABILITADO`** (`lib/estilos`): la receta de `:disabled` del kit (cursor `not-allowed` y atenuado al 60 %) se exporta para usarla en controles propios; `CAMPO_BASE`, `SELECT_NATIVO` y `BotonCerrar` la usan y se ven igual que antes (#346). No cubre `aria-disabled`. Vuelve a copiar `lib/estilos.ts` y `ui/boton-cerrar.tsx`.

### Changed
- **Un `BotonCerrar` con `disabled` ahora se ve deshabilitado**: cursor `not-allowed` y la X atenuada al 60 % (al 40 % con `heredarColor`), sin añadir clases (#334). Si lo compensabas con clases propias (`disabled:opacity-*`), puedes quitarlas; las tuyas siguen mandando. Vuelve a copiar `ui/boton-cerrar`.
- **`CampoCodigo` dentro de un `Campo` toma el nombre de su etiqueta** (`aria-labelledby`), en lugar de anunciarse siempre como «Código de verificación» (#337). Un `textos.grupo` explícito sigue mandando, y suelto o con otro `id` no cambia. Qué se rompe al subir de versión (paquete npm o copia): las pruebas de la app que buscan el grupo como «Código de verificación» dentro de un `Campo` con etiqueta lo encuentran ahora por la etiqueta; `textos={{ grupo: "Código de verificación" }}` conserva el nombre anterior. Quien lo copió con la CLI, que vuelva a copiar `formularios/campo-codigo`.
- **`khipu-ds add movimiento` ya no copia `components/movimiento` en silencio: falla (sale con 1, sin copiar nada) y pide la clave completa.** Usa `add components/movimiento` para el provider de movimiento o `add lib/movimiento` para las curvas y duraciones. Los demás nombres repetidos (`calendario`, `grupo-casillas`, `rail`) copian lo mismo que antes, porque el componente ya trae su `lib/`; lo que cambia es la salida: `list` y «Componentes resueltos» de `add` muestran los cuatro con su clave completa. Nada que volver a copiar (#135).
- **`Paleta` cambia su recorrido con el teclado y su marcado:** las opciones salen del orden de Tab y el foco se queda en el buscador; se eligen con ↓, ↑ y Enter. El buscador pasa a ser `combobox` y las opciones dejan de ser `button` (una prueba o un estilo que los busque así debe cambiarlo). Vuelve a copiar `navegacion/paleta` (#293).

### Fixed
- `AvisoResponsivo` y `Tooltip`: en colores forzados (Windows) llevan un borde de 1 px; antes se confundían con la página. Fuera de ese modo no cambia nada. Con la CLI, vuelve a copiar con `--force` `patrones/aviso-responsivo`, `feedback/tooltip` y `lib/estilos` (#295).
- Con el modo de colores forzados del sistema, los botones secundarios (`ACCION_SECUNDARIA`, `BOTON_SECUNDARIO` y `BOTON_SECUNDARIO_PIE`) muestran su borde: era una sombra, que ese modo anula, y quedaban como texto suelto (#296). En las pestañas segmentadas el foco se dibuja más adentro en ese modo. Fuera de él no cambia nada. Vuelve a copiar `lib/estilos.ts`.
- `khipu-ds add` con un nombre como `constructor` responde «No se encontró» en vez de fallar con un stack trace (#135).
- `Paleta` (⌘K) sigue el patrón combobox: el lector de pantalla recibe la opción activa al moverse con las flechas (con el nombre de su grupo), la lista la mantiene a la vista y «Sin resultados» se anuncia. Con la CLI, vuelve a copiar con `--force` `navegacion/paleta` (#293).
- Con el modo de colores forzados del sistema, los popups muestran su límite: `Select`, `Menu` y sus submenús, `Popover` (también el calendario de `EntradaFecha`), `HoverCard`, `Dialog`, `Sheet`, `Drawer`, las listas de `Combobox`, `Autocomplete` y `EntradaHora` y la etiqueta flotante de los gráficos (#295). Su borde era una sombra, que ese modo anula. Fuera de él no cambia nada. Vuelve a copiar `lib/estilos.ts`, `ui/select.tsx`, `ui/menu.tsx`, `ui/popover.tsx`, `ui/hover-card.tsx`, `ui/dialog.tsx`, `ui/sheet.tsx`, `ui/drawer.tsx` y `datos/grafico.tsx`.
- Las tarjetas elevables (`TARJETA_ELEVABLE`, usada por `Metrica`, `Kpi`, `TarjetaMetrica` y `TarjetaEnlace`) ya no vibran con el cursor quieto en su borde inferior. Al subir 2 px se apartaban del puntero, perdían el hover, bajaban y volvían a subir en bucle (#319). Mientras está elevada, un `::before` transparente detrás del contenido cubre la huella que tenía en reposo. El aspecto no cambia, y con «reducir movimiento» todo sigue igual. Vuelve a copiar `lib/estilos.ts`.

## [0.18.0] - 2026-12-25

### Added
- `EntradaMes` (`formularios/entrada-mes`): elige un mes y año (`YYYY-MM`) en una grilla de 12 meses, con `min`, `max` y `locale`; exporta el tipo `PropsEntradaMes` (#120).
- `Calendario` admite `modo="rango"` (tramo pintado, dos meses desde `md` con `meses={2}`), `textos` y `focoInicial`; `EntradaRangoFechas` admite `min`, `max`, `locale`, `textosAtajos` y `textosCalendario`; `entrada-fecha` exporta el tipo `PropsEntradaFecha`; `isoHoy` de `lib/formato` queda obsoleta en favor de `hoyIso` de `lib/calendario` (#120).
- `lib/estilos`: recetas `SELECCION_FORZADA`, `TRAMO_FORZADO` y `ACTUAL_FORZADO` para marcar estados en colores forzados (#298).
- `ConfirmacionEnLinea focoTrasConfirmar`: adónde va el foco cuando el consumidor desmonta el componente tras confirmar (#279).
- `ToastProvider` acepta `etiqueta` para traducir el nombre de la zona de avisos (#270).

### Changed
- `EntradaFechaBase` acepta `formatear` y `calendario` exporta `BOTON_MES`, para compartirlos con `EntradaMes` (`@internal`, ADR 0001). Si copiaste con la CLI, vuelve a copiar `entrada-fecha` y `calendario` junto con `entrada-mes`: `npx github:bacsystem/khipu-design-system add entrada-mes entrada-fecha calendario lib/calendario --force` (#120).
- **`EntradaRangoFechas` abre un calendario de rango:** cada una de las dos fechas muestra el tramo y deja elegir los dos extremos; el calendario ya no se corta en el otro extremo (desde «inicio», una fecha posterior a `hasta` la vacía). Desde `md`, el popover muestra dos meses y mide unos 600 px de ancho. Un atajo que se sale de `min`/`max` queda deshabilitado y lo explica en su `title`. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-rango-fechas entrada-fecha calendario formato --force` (#120).
- **El foco de las acciones masivas, los controles de filtro y el botón de ordenar es un contorno, no una sombra ni el del navegador** (#270): `ACCION_MASIVA`, `ACCION_MASIVA_PELIGRO` y el botón de quitar la selección de `TablaDatos` usan la receta nueva `FOCO_INVERTIDO` (contorno hacia dentro en `--background`, que también se ve en modo de colores forzados); `CONTROL_FILTRO` y el botón de ordenar llevan `FOCO`. El contorno base de `theme.css` pasa de `outline-ring/50` (2.71:1) a `outline-ring`. Vuelve a copiar `lib/estilos.ts`, `styles/theme.css` y `datos/tabla-datos.tsx`.
- **`ConfirmacionEnLinea` cambia su comportamiento y su marcado mientras confirma:** los botones pasan de `disabled` a `aria-disabled` (siguen recibiendo el foco y no repiten la acción), la pregunta los describe (`aria-describedby`), el error va en una región `role="alert"` siempre presente y el foco se mueve como se explica en `### Fixed`. Una prueba que mire `disabled` o busque el error por su `<span>` debe cambiarlo. Archivos a volver a copiar: `patrones/confirmacion-en-linea` y `lib/foco-confirmacion` (#279).
- **El foco de teclado cambia de aspecto en `formularios/`:** los días de `Calendario` pasan de una sombra (invisible en el modo de colores forzados) a un contorno, y los presets de `EntradaRangoFechas`, el botón del ojo de `Contrasena`, el de limpiar de `Buscador` y de `EntradaFecha` y el de quitar el archivo de `ZonaArchivos` pasan del foco del navegador al del kit. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add calendario entrada-rango-fechas contrasena buscador zona-archivos entrada-fecha --force` (#270).
- **El anillo de foco de los botones de `EntradaHora` se separa 2 px, como en el resto del kit (`FOCO`), también fuera del modo de colores forzados:** «Quitar la hora» y «Abrir las horas», incluidos los de la hora de `EntradaFechaHora`. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-hora lib/estilos --force` (#273).
- **`Paleta` cambia cómo se marca la opción activa:** al llegar a una opción con Tab pasa a ser la activa y, mientras el foco está en la lista, el puntero no la cambia; pulsar una opción con el mouse ya no le quita el foco al buscador. Vuelve a copiar `navegacion/paleta` (#273).
- **Tras quitar la fecha o el mes con la ✕ de un campo con etiqueta (`Campo` o un `<label htmlFor>` propio), el `placeholder` describe el disparador (`aria-describedby`):** el lector de pantalla oye que quedó vacío, además de la etiqueta. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-fecha --force` (#297).
- **El foco de teclado de estos controles pasa del contorno del navegador al del kit** (`FOCO` o `FOCO_INTERIOR`): la marca (`LogoMarca`), los enlaces del sidebar y del índice de secciones, `ThemeToggle`, `BotonCopiar`, el código y el `Segmentado` de `BloqueCodigo`, el buscador y las opciones de `Paleta` (antes no mostraban nada) y los toasts con su botón de acción y su zona (F6). Sobre el código oscuro el contorno es del color del texto y va 4 px hacia dentro. El buscador de `Paleta` gana esquinas redondeadas y 8 px de margen interior, y al autoenfocarse muestra el contorno. Con la CLI, vuelve a copiar con `--force`: `nav/logo`, `nav/sidebar-nav`, `nav/theme-toggle`, `navegacion/indice-secciones`, `navegacion/paleta`, `patrones/boton-copiar`, `patrones/bloque-codigo` y `feedback/toast` (#270).
- **La zona de avisos de `ToastProvider` se llama «Avisos» en lugar del «Notifications» en inglés de base-ui.** Una prueba que la busque por ese nombre debe actualizarlo. Vuelve a copiar `feedback/toast` (#270).
- **El área con scroll y los ítems de menú muestran el foco** (#270): el viewport de `ScrollArea` usa `FOCO_INTERIOR` en vez de no mostrar nada, y los ítems de `Menu` dibujan un contorno en modo de colores forzados, donde su resaltado de fondo desaparece. Vuelve a copiar `ui/scroll-area.tsx` y `ui/menu.tsx`.
- **`khipu-ds verificar` (grupo `alturas`) y `check:alturas` marcan también la altura fija detrás de `data-*`, `aria-*`, `has-*`, `group-*`, `peer-*`, `supports-*`, `[@…]`, de un selector donde `&` es el sujeto (`[.foo_&]:h-10`) y de una variante arbitraria sin `&` (`[.activo]:h-10`, `[:hover]:h-10`)** (#265): antes pasaban sin aviso. Una app que hoy pasa y usa esas variantes sobre un control empezará a fallar. Quita la altura (todo control mide `h-control`), o déjala con `// alturas-ok` o en la baseline.
- **Las fechas de `EntradaRangoFechas` son más anchas y ya no se recortan:** de 160 px pasan a 192 px por debajo de `md` y a 176 px desde `md`; una fila que antes daba para las dos justas puede pasarlas a dos líneas. En `EntradaFechaHora` la hora baja de línea cuando a la fecha le quedarían menos de esos anchos. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-rango-fechas entrada-fecha-hora --force` (#281).

### Fixed
- Con colores forzados, `Calendario` y `EntradaMes` distinguen el día o mes elegido (borde), el actual (subrayado) y los días intermedios de un rango (borde punteado); antes solo quedaba la negrita. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add calendario entrada-mes lib/estilos --force` (#298).
- Con el modo de colores forzados del sistema, los campos (`CAMPO`, `AreaTexto`, `SELECT_NATIVO`, `GrupoEntrada`, el disparador de `Select` y `ui/Input`) muestran un contorno al recibir el foco: el borde de acento y el halo desaparecían (#273). Fuera de ese modo no cambia nada. Vuelve a copiar `lib/estilos.ts`, `ui/input.tsx` y `ui/menu.tsx`.
- `ConfirmacionEnLinea` ya no deja caer el foco en el `body`: al abrir va a «Cancelar» (la pregunta se lee con el botón), al cancelar o terminar bien vuelve al disparador y con error se queda en el botón de confirmar, con el error anunciado. Con la CLI, vuelve a copiar con `--force` `patrones/confirmacion-en-linea` y `lib/foco-confirmacion` (#279).
- Con colores forzados, el `Combobox` múltiple, `StepperNumerico` y las opciones resaltadas de `Combobox`, `Autocomplete` y `EntradaHora` muestran un contorno. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add combobox stepper-numerico autocomplete entrada-hora lib/estilos --force` (#273).
- `SelectorContexto`: en colores forzados (Windows) la opción resaltada lleva un contorno; antes el fondo se anulaba y no se veía cuál era. Con la CLI, vuelve a copiar con `--force` `nav/selector-contexto` y `lib/estilos` (#273).
- `Paleta` (⌘K): en colores forzados la opción activa lleva un contorno. Con la CLI, vuelve a copiar con `--force` `navegacion/paleta` (#273).
- Al quitar la fecha o el mes con la ✕ (`EntradaFecha` con `limpiable`, la fecha de `EntradaFechaHora` y `EntradaMes`), el foco vuelve al disparador en vez de caer en `<body>`. Vuelve a copiar: `npx github:bacsystem/khipu-design-system add entrada-fecha --force` (#297).
- `khipu-ds verificar` y `check:alturas` ya no marcan lo que no es la altura del control: `[&_svg]:!size-4` (con `!` delante) y `*:h-7` o `**:…:h-7` (los hijos) (#265). Si lo tenías en la baseline, la entrada queda sobrante y con `--estricto` sale con 1 («Entradas de baseline sin uso»): pasa una vez `--podar`.
- Con el modo de colores forzados del sistema, en el popup de `Select` y `SelectCampo` solo la opción resaltada lleva contorno: antes lo llevaban todas y se distinguía solo por el color (#287). Fuera de ese modo no cambia nada. Vuelve a copiar `ui/select.tsx` y `lib/estilos.ts`.
- `khipu-ds verificar` numera las líneas de los hallazgos y exenciones en tiempo lineal: en un archivo con muchos hallazgos (o muchos `estilos-ok`) el análisis ya no crece con el cuadrado del tamaño (#303). Las líneas, la salida, el código de salida y la baseline no cambian. Re-copiar: nada (la CLI se ejecuta desde el paquete).

## [0.17.0] - 2026-12-24

### Added
- `AreaTexto`: `autoAjuste` (crece con el texto, con `minFilas` y `maxFilas`) y `contador` (con `maxLength`: «120/250» y aviso al lector de pantalla cerca del límite; textos en `textosContador`). Sin ellas no cambia. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add entrada --force`. (#122)
- **`BotonCerrar`** (`ui/boton-cerrar`): la X de cerrar común, en 32 px (`tamano="default"`) o compacta (`"sm"`), con `etiqueta` y `heredarColor` (#124).
- `Alerta` se puede descartar con `onCerrar`; `etiquetaCerrar` traduce «Cerrar aviso».
- `ToastProvider` acepta `etiquetaCerrar` («Cerrar» por defecto): el nombre de la X de los avisos ya se puede traducir (#44).
- `CabeceraSeccion nivel={2 | 3 | 4}` elige el nivel del encabezado, para que una sección anidada baje a `h3` o `h4`. Sin la prop sigue siendo `h2` (#107). Con la CLI, vuelve a copiar `patrones/cabecera-seccion`.
- Patrón documentado para un `Formulario` dentro de un diálogo, con el pie fuera del formulario y el botón de enviar enlazado con `form` (#107).
- `GrupoBotones` admite `multiple`: varias opciones activas a la vez, para filtros combinables. `valor`, `defaultValor` y `onCambio` hablan en listas, se puede dejar sin ninguna y los valores llegan en el orden de `opciones`. Sin `multiple` no cambia nada. Para tenerlo con la CLI, re-copia `ui/grupo-botones`. ([#130](https://github.com/bacsystem/khipu-design-system/issues/130))
- `IndicadorBadge` (`ui/indicador-badge`) acepta `punto="metido"`, un punto de 8 px 4 px hacia dentro para botones de icono que no pueden sobresalir, y `atributosMarca` (`data-*`, `title`, `className`) para la marca visible. Para tenerlo con la CLI, re-copia `ui/indicador-badge`.
- **`IndiceSecciones`** (`navegacion/indice-secciones`): índice de una página larga que marca la sección que se lee (`aria-current`), salta a ella pasándole el foco y respeta «reducir movimiento» (#127).
- `PaginationLink`, `PaginationPrevious` y `PaginationNext` (`ui/pagination`) aceptan `deshabilitado`: no navegan ni con el puntero ni con Enter, Tab los salta, se ven atenuados y se anuncian deshabilitados. Para tenerlo con la CLI, re-copia `ui/pagination`.
- Submenús: `MenuSubmenu`, `MenuSubmenuTrigger` y `MenuSubmenuContent` en `ui/menu`, y `hijos` en las acciones de `MenuAcciones` («Exportar ▸ PDF / XML / CSV»). Los menús sin `hijos` no cambian. Para tenerlo con la CLI, re-copia `ui/menu` y `navegacion/menu-acciones`. ([#117](https://github.com/bacsystem/khipu-design-system/issues/117))
- **`TarjetaEnlace`** (`patrones/tarjeta-enlace`): tarjeta clicable entera sin anidar controles en el enlace; los propios van en `accion` y el foco se ve alrededor de la tarjeta. Admite `href` o `render={<Link />}` (#128).
- Textos que antes estaban fijos en español y ahora se pueden traducir, con el mismo valor por defecto (#44). Con la CLI, vuelve a copiar `navegacion/paleta`, `nav/selector-apariencia`, `nav/sidebar-nav` y `nav/barra-inferior`:
  - `Paleta`: `etiqueta` (nombre del diálogo) y `textoSinResultados` (`{busqueda}` es lo escrito).
  - `SelectorApariencia`: `textos`, con los rótulos y el nombre accesible de cada grupo.
  - `SidebarNav` (y `SidebarContent textosNav`): `textos.pronto` y `textos.proximamente` para los ítems sin `href`.
  - `BarraInferior`: `etiquetaProximamente`.
- `Autocomplete`, `StepperNumerico`, `Deslizador`, `Interruptor`, `GrupoOpciones`, `ZonaArchivos`, `Buscador` y `EntradaRangoFechas` aceptan `invalido` y `describidoPor`; `Deslizador` y `GrupoOpciones`, además, `id`.
- La etiqueta de `Campo` lleva `id="<id>-etiqueta"`, para nombrar con ella lo que no puede recibir `<label for>`.
- `FOCO_ERROR_CAMPO` en `lib/estilos`: solo el contorno de foco de teclado de un campo con error, para controles propios que ya mantienen su borde rojo en todos los estados. Un disparador con `FOCO_CAMPO_VISIBLE` necesita `ERROR_CAMPO`. (#197)
- `EntradaRangoFechas`: `etiquetaDesde` y `etiquetaHasta`. `EntradaFecha`: `etiqueta`, que se antepone al nombre accesible del disparador. (#237)
- `CASILLA` en `lib/estilos`: la caja común de `Casilla` y de la columna de selección de `TablaDatos`, sin cambios visibles. Si vuelves a copiar `casilla` o `tabla-datos`, copia también `lib/estilos` (`npx github:bacsystem/khipu-design-system add lib/estilos casilla tabla-datos --force`). (#170)

### Changed
- **El foco de teclado de botones, enlaces, pestañas y acciones pasa de un anillo `ring-ring/50` a un contorno de `--ring` entero** (`FOCO`): con la mitad de opacidad daba 2.71:1 sobre el fondo en claro, por debajo del 3:1 de WCAG 2.2 (#260). La geometría no cambia (2 px, con 2 px de separación donde ya la había; hacia dentro en pestañas, segmentos y filas con scroll, con la receta nueva `FOCO_INTERIOR`), pero el foco se ve más oscuro en claro y más claro en oscuro, y la separación ya no pinta el color del fondo sobre una tarjeta. Al ser un `outline`, también se ve en el modo de colores forzados. Si usas la CLI, vuelve a copiar con `--force`: `lib/estilos`, `ui/button`, `ui/badge`, `ui/grupo-botones`, `ui/toolbar`, `formularios/chip-quitable`, `formularios/entrada-fecha`, `formularios/entrada-hora`, `formularios/entrada-monto`, `formularios/grupo-entrada`, `formularios/zona-archivos`, `nav/centro-notificaciones`, `nav/menu-usuario`, `nav/selector-contexto`, `navegacion/menu-acciones`, `patrones/pie-tabla`, `patrones/tarjeta-enlace` y `ui/selector-por-pagina`. El pie de `TablaDatos` (`PieTabla` y `SelectorPorPagina`) no tenía foco propio y mostraba el del navegador: ahora lleva el del kit. En `GrupoEntrada`, el botón de acción lleva el foco hacia dentro, para que no se monte sobre el borde de la caja. `Button` y `Badge` en variante `destructive` tenían un anillo de foco rojizo (`ring-destructive`); ahora usan el mismo contorno de `--ring` que las demás variantes. Así el foco es el mismo en todo el kit, y `check:contraste` y el test lo miden sobre cada superficie. Un estilo propio que dependa de `ring` en `:focus-visible` (por ejemplo, `focus-visible:ring-0` para quitarlo) ya no lo quita: usa `focus-visible:outline-none`.
- **`khipu-ds verificar` (grupo `alturas`) y `check:alturas` marcan `[&]:h-<fijo>` y `[&]:size-<fijo>` sobre un control** (#244): antes pasaban sin aviso. Una app que hoy pasa y usa ese modismo empezará a fallar. Quita la altura (todo control mide `h-control`; `[&]:h-auto` sigue permitido), o déjala con `// alturas-ok` o en la baseline.
- **`khipu-ds verificar` (grupo `alturas`) y `check:alturas` marcan también `[&:hover]:h-<fijo>`, `[&.clase]:h-<fijo>`, `[&&]:h-<fijo>` y `[&[atributo]]:h-<fijo>` (y sus `size-`) sobre un control** (#262): antes pasaban sin aviso. Una app que hoy pasa y usa esas variantes empezará a fallar. Quita la altura (todo control mide `h-control`), o déjala con `// alturas-ok` o en la baseline. `[&_svg]`, `[&>…]` y los pseudo-elementos siguen permitidos. También se marcan las listas que se quedan en el control (`[&:hover,&:focus]:h-<fijo>`). En cambio, una cadena que baja a otro elemento (`[&_svg]:hover:size-4`, que antes se marcaba) deja de marcarse: si la tenías en la baseline, la entrada queda sobrante (`--podar` la quita).
- **La X de cerrar es un solo componente y hay que volver a copiar estos archivos** con `khipu add … --force`: `ui/boton-cerrar` (nuevo), `ui/dialog`, `ui/sheet`, `ui/popover`, `navegacion/panel-lateral`, `feedback/toast`, `feedback/banner` y `feedback/alerta`. Ninguna X cambia de tamaño, color ni hover. Lo que sí cambia: en `Popover`, `Toast`, `Banner` y `PanelLateral` el foco con teclado pasa del contorno del navegador al anillo del kit; `Alerta` suma un `<div class="contents">` alrededor del texto y la acción (sin efecto en el diseño sin `onCerrar`, pero un selector como `[role=status] > div` lo nota); y en `DialogContent` y `SheetContent` el nombre de la X pasa de un texto oculto a `aria-label`: `getByRole("button", { name })` sigue igual, `getByText("Cerrar")` ya no la encuentra.
- **La marca de sin leer de `CentroNotificaciones` la pinta `IndicadorBadge punto="metido"` y cambia el HTML:** la campana va dentro de un `<span data-slot="indicador-badge">`, así que `button > svg`, `button > [data-sin-leer]` y las capturas de marcado (snapshots) dejan de coincidir. El punto mide y se ve igual, con `data-sin-leer` en la marca; la diferencia es que con colores forzados (alto contraste de Windows) ahora se ve, y antes desaparecía. Con la CLI: `npx github:bacsystem/khipu-design-system add centro-notificaciones indicador-badge --force` (sin `--force`, `add` no actualiza un `indicador-badge` copiado en la 0.16 y falla el tipo) (#171).
- **Dentro de un `Campo` con el mismo `id`, esos controles ahora anuncian su error o su ayuda al lector de pantalla y se marcan en rojo** (antes no decían nada). `GrupoOpciones`, `EntradaRangoFechas` (como grupo) y `Deslizador` pasan además a nombrarse con la etiqueta del `Campo`. Si ya enlazabas el mensaje a mano, `describidoPor` se suma e `invalido={false}` quita la marca. Con la CLI, vuelve a copiar `campo`, `autocomplete`, `stepper-numerico`, `deslizador`, `casilla`, `opciones`, `zona-archivos`, `buscador` y `entrada-rango-fechas` (`npx github:bacsystem/khipu-design-system add <nombre> --force`).
- **`EntradaFecha` ocupa ahora el ancho de su contenedor, como `Entrada`:** antes medía lo que su texto y se salía de una celda estrecha (166 px en una de 160). En un contenedor de bloque, o en medio de una línea de texto, pasa a ocupar la línea entera; en una fila `flex` no cambia, y con `enBarra` sigue midiendo su texto, sin pasar del contenedor. Para recuperar el ancho de antes, `className="inline-flex"`. Vuelve a copiar `entrada-fecha`: `npx github:bacsystem/khipu-design-system add entrada-fecha --force`.
- **`GrupoBotones`: en tema oscuro el botón activo se ve elevado, no hundido.** Usa `input` de fondo, como el resto de controles segmentados; en claro no cambia nada. Para tenerlo con la CLI, re-copia `ui/grupo-botones`. ([#230](https://github.com/bacsystem/khipu-design-system/issues/230))
- **`ListaDatos` se reparte según el ancho de su contenedor, no el de la ventana.** En un panel, una pestaña o una columna estrecha de una pantalla ancha ahora se apila en vez de desbordarse, y los valores largos se parten. Cambia lo que se ve: cada fila va en línea desde 24rem de contenedor (con `columnas={2}`, desde 42rem) y las dos columnas salen desde 34rem, cuando antes todo dependía de una ventana de 640 px. El ancho de la lista ya no depende de su contenido: en un padre que se ajusta a él (`w-fit`, `items-start` o `justify-items-start`, un hijo de fila flex sin `flex-1`, una celda de tabla, una pista de grid `auto`, un popover `absolute`) mide 16rem y va apilada. Para otro ancho: en `items-start` o `justify-items-start` basta `w-full` en la lista; en una fila flex, `w-full` o `flex-1`; siempre que la lista sea hijo directo (con un envoltorio en medio se queda en 16rem). En `w-fit`, una celda, una pista `auto` o un popover no basta: dale ancho al padre o uno fijo a la lista. Para tenerlo con la CLI, re-copia `datos/lista-datos`. ([#222](https://github.com/bacsystem/khipu-design-system/issues/222))
- **`khipu-ds verificar` ya no cuenta lo que `add` copia sin cambios, y `--estricto` puede fallar tras actualizar:** si tu `--baseline` tiene hallazgos de ese código, ahora sobran y con `--estricto` sale con 1. Pasa una vez `--podar`. Verifica con la misma versión con la que copiaste (`npx github:bacsystem/khipu-design-system#vX.Y.Z verificar`), o vuelve a copiar con `add --force` (pisa tus cambios en esos archivos): si no, las líneas que el kit cambió después se cuentan como tuyas (#219).
- **El lector de pantalla anuncia otra cosa: las dos fechas de `EntradaRangoFechas` pasan a llamarse «Fecha de inicio: …» y «Fecha de fin: …», y `ZonaArchivos` con un archivo elegido, dentro de un `Campo`, es un grupo con el nombre de su etiqueta.** Con la CLI, vuelve a copiar `entrada-fecha`, `entrada-rango-fechas` y `zona-archivos` (`npx github:bacsystem/khipu-design-system add <nombre> --force`). (#237)
- **`EntradaMonto`, `EntradaDecimal`, `Contrasena` y `Buscador variante="campo"` son ahora un `GrupoEntrada`, con tres cambios de comportamiento:** al enfocar el selector de moneda o el ojo se enciende además el borde de la caja, el control deshabilitado se atenúa entero y el botón de limpiar del `Buscador` es un `Button` `icon-xs` (24 px, antes 22). Conservan sus props. Vuelve a copiar `entrada-monto`, `entrada-decimal`, `contrasena`, `buscador`, `entrada` y `lib/estilos`: `npx github:bacsystem/khipu-design-system add entrada-monto entrada-decimal contrasena buscador entrada lib/estilos --force`.
- **`Buscador variante="campo"`: el ancho lo da el contenedor; un `w-*` en `className` ya no lo cambia** (`className` y las demás props siguen yendo al `<input>`). Para recuperar el ancho, ponlo en un contenedor (`<div className="w-64"><Buscador variante="campo" … /></div>`). Vuelve a copiar `buscador`: `npx github:bacsystem/khipu-design-system add buscador --force`.
- `Shell`: en las páginas que tienen un `IndiceSecciones`, `main` pasa a `overflow-x: visible` desde `md` para que el índice se quede pegado; el resto no cambia. Con la CLI, re-copia `nav/shell` con `--force` (#127).
- `Deslizador`: `etiqueta` es opcional cuando lo nombra un `Campo`. El tipo exige `etiqueta` o `id`, y en desarrollo avisa en consola si se queda sin nombre.
- El paquete desarrolla con `shadcn` `^4.24.1` (la versión cuyo CSS va en `dist/styles/shadcn.css`) y prueba el peer `next` 15.5 con 15.5.31. Los `peerDependencies` no cambian y ahora un test fija la lista completa (#184).
- El símbolo de moneda de `EntradaMonto` y la lupa del `Buscador variante="campo"` llevan `aria-hidden`: el lector de pantalla ya no los lee (el código de moneda y el selector, sí).
- `Buscador variante="campo"` dentro de un `Campo` con el mismo `id` recibe ahora su error o su ayuda (`aria-invalid`, `aria-describedby`).

### Fixed
- `PieDialogo`: cuando los botones no caben, pasan a otra línea en lugar de desbordar el diálogo en pantallas estrechas (#107). Con la CLI, vuelve a copiar `patrones/cabecera-dialogo`.
- `Acordeon` y `Colapsable` con un panel abierto de entrada ya no dejan en consola el aviso de base-ui «CSS transitions and CSS animations both detected» con «reducir movimiento». La animación de altura no cambia. Con la CLI, re-copia `navegacion/acordeon` y `navegacion/colapsable` con `--force` (#162).
- El caret de `Acordeon` es decorativo y sale del árbol de accesibilidad (`aria-hidden`); el nombre del disparador no cambia (#162).
- `AreaTexto` ignoraba `rows` (y un `className` con `h-*`): la altura de `CAMPO` la fijaba. Sin `rows` sigue midiendo 80 px. La receta nueva `CAMPO_BASE` (`lib/estilos`) es `CAMPO` sin altura. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add lib/estilos entrada --force`. (#244)
- `Buscador`: al pulsar «Limpiar búsqueda» el foco vuelve al campo (antes caía en `<body>`), y con `disabled` o `readOnly` ya no hay botón de limpiar que vacíe el valor. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add buscador --force`.
- `Calendario` con `min`/`max` (y el de `EntradaFecha`): las flechas de la cabecera ya no llevan a un mes sin ningún día habilitado (quedan con `aria-disabled`), y un `valor` (o el día de hoy) fuera de rango abre en el límite más cercano, con un día enfocable. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add calendario lib/calendario --force`.
- `Calendario` con `min`/`max` (y el de `EntradaFecha`): una tecla que iba más allá del límite cambiaba de mes sin mover el foco. Ahora flechas, Inicio/Fin y RePág/AvPág (también con Shift) se detienen en el primer o el último día habilitado. Y, con límites o sin ellos, una tecla que no mueve el foco (Inicio sobre un lunes, Fin sobre un domingo del mes vecino) ya no cambia el mes mostrado. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add calendario lib/calendario --force`.
- `Campo`: en una fila de formulario estirada por un vecino más alto, la etiqueta y el control se quedan arriba en vez de bajar. Si dependías del estirado, `className="content-stretch"` recupera el reparto anterior entre las filas; para que un control (un `AreaTexto` con `h-full`) llene la celda de verdad, usa `className="grid-rows-[auto_1fr]"`, o `grid-rows-[auto_1fr_auto]` si el campo tiene ayuda o error. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add campo --force`. (#190)
- `khipu-ds verificar` avisa de una altura cambiada en `GrupoEntrada`, tanto en `cn(GRUPO_CAMPO, "h-9")` como en `<GrupoEntrada className="h-9">` (#193).
- Un campo con error no mostraba el foco en tema claro, y en oscuro perdía el borde rojo al enfocarlo. Ahora el rojo se mantiene siempre y el foco de teclado añade un contorno de 2 px en `--ring`, separado del borde. Los campos sin error no cambian. Como excepción, `Entrada` o `AreaTexto` con `invalido` y un `aria-invalid="grammar"` o `"spelling"` propio ya no pintan el borde rojo. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add lib/estilos entrada entrada-hora campo-codigo combobox --force`. (#197)
- El foco de teclado de `Casilla`, la casilla de `TablaDatos`, `Interruptor`, los radios de `GrupoOpciones`, las flechas y el botón «Hoy» de `Calendario` y la tarjeta tocable de `TablaDatos` en móvil era un anillo casi invisible en claro: ahora es un contorno opaco (receta nueva `FOCO_CONTORNO` en `lib/estilos`). `ui/input` con error muestra ese mismo contorno al enfocarlo. Para copiarlo con la CLI: `npx github:bacsystem/khipu-design-system add casilla opciones calendario tabla-datos input --force` (#210).
- `Deslizador` no mostraba el foco de teclado: la manija con foco lleva ahora un contorno en `--ring`. `Casilla` y `GrupoOpciones` con error añaden ahora el mismo contorno de foco que `CAMPO`. Para volver a copiarlo: `npx github:bacsystem/khipu-design-system add lib/estilos casilla deslizador opciones --force`. (#251)
- `GraficoAnillos` seguía dibujando los anillos con «reducir movimiento»: ahora aparecen en su estado final, sin error de hidratación. Para tenerlo con la CLI, re-copia `datos/grafico` y `datos/trazo-animado`.
- Con «reducir movimiento», los gráficos (líneas y área, barras, dona, anillos y el sparkline) se veían vacíos en la primera carga hasta que la página se hidrataba. Ahora el HTML del servidor ya se ve completo. Sin la preferencia no cambia nada. Para tenerlo con la CLI, re-copia `datos/grafico` y `datos/trazo-animado`. ([#212](https://github.com/bacsystem/khipu-design-system/issues/212))
- `NumeroAnimado` volvía a contar desde 0 cada vez que cambiaba `valor`: ahora cuenta desde el número que se está mostrando. Al montarse sigue contando desde 0, y con «reducir movimiento» salta al valor. Para tenerlo con la CLI, re-copia `patrones/numero-animado`.
- Con error, el contorno de foco de `Interruptor` se separa del anillo rojo, y un radio marcado de `GrupoOpciones` muestra el borde de error. Para copiarlo con la CLI: `npx github:bacsystem/khipu-design-system add casilla opciones --force` (#263).
- `NumeroAnimado` (y `textoContador`, en `lib/movimiento`) ya no muestra «-0» con los valores entre −0,5 y 0, por ejemplo al contar de 3 a −3. Con la CLI, re-copia `lib/movimiento` con `--force` (#227).
- `khipu-ds verificar`: un proyecto recién creado con `add` sale en verde (lo que edites en los archivos copiados se sigue revisando), ya revisa la altura de un control con llaves anidadas antes de `className` (`accionInicio={<SelectCampo value={pais} />}`) y los avisos dicen la altura real del token (32 px, no 34) (#219).
- `ZonaArchivos` vacía muestra el anillo de foco al llegar con el teclado, y con archivo ya no deja el `<label for>` sin destino. (#237)
- `ChipFlotante` (`patrones/chip-flotante`) con `pulso` y «reducir movimiento», montado ya en el cliente (al navegar, sin recargar), nace en su tamaño final en vez de escribir un primer estado encogido. El hook que ya usaban los gráficos pasa a `datos/nace-quieto` (interno, no es API). Con la CLI, re-copia con `--force` `patrones/chip-flotante`; `datos/nace-quieto` se copia solo (#196).

## [0.16.0] - 2026-12-23

### Added
- **`Casilla indeterminado`** (`formularios/casilla`): guion y `aria-checked="mixed"`, el mismo dibujo que la casilla de `TablaDatos`. También `value`, lo que envía un `<form>` nativo. Sin las props nuevas no cambia.
- **`GrupoCasillas`** (`formularios/grupo-casillas`): leyenda, valor `string[]`, `seleccionarTodos` (padre indeterminado con selección parcial), `ayuda`/`error` y envío nativo con `nombre`.
- **`GrupoCampos`** (`formularios/grupo-campos`): `fieldset` + `legend` con el estilo de sección, para dividir un `Formulario` largo.
- **`GrupoEntrada`** (`formularios/grupo-entrada`): una `Entrada` con `prefijo`, `sufijo`, `accionInicio` y `accionFin` (botón o `SelectCampo`) en una sola caja de `h-control`, con un solo anillo de foco y enlazada con `Campo`. Con `useGrupoEntrada` y las recetas `GRUPO_CAMPO`/`CAMPO_EN_GRUPO`.
- **Si usas la CLI y ya tienes `entrada` o `lib/estilos`:** `khipu add grupo-entrada` no los sobrescribe (sin `--force` saltan los archivos que ya existen): sin el `lib/estilos` nuevo no compila (falta `GRUPO_CAMPO`) y con la `entrada` anterior se ve un borde doble. Vuelve a copiarlos con `node cli/khipu.mjs add entrada lib/estilos --force`; `--force` pisa también sus dependencias (`lib/utils`, `campo-contexto`), con tus cambios locales. Fuera del grupo no cambian.
- **`IndicadorBadge`** (`ui/indicador-badge`): contador («99+», `max` configurable) o punto superpuesto en un icono, botón o avatar, con cinco tonos y la cifra en el nombre accesible (`etiqueta(cuenta)`, traducible). `0`, negativos y valores no numéricos no pintan nada.
- `Avatar` acepta `estado` (`en-linea`, `ausente`, `ocupado`): un punto con forma propia y su texto accesible, traducible con `textosEstado`. Sin `estado` no cambia; para tenerlo con la CLI, re-copia `ui/avatar`.
- **`Tabs orientacion="vertical"`** (`navegacion/tabs`): pestañas laterales para páginas de configuración, con indicador a la izquierda, `aria-orientation="vertical"` y navegación con ↑/↓ e Inicio/Fin. Con el componente a menos de 36rem de ancho la lista queda arriba del panel, sin scroll horizontal. Sin la prop, `Tabs` pinta el mismo HTML que antes (#126).
- `CentroNotificaciones mostrarCuenta` (`nav/centro-notificaciones`): muestra la cifra de sin leer («99+» por encima de 99) sobre la campana en lugar del punto, con `IndicadorBadge`. Sin la prop, la campana no cambia; el nombre accesible es el mismo en los dos casos. Para tenerlo con la CLI, re-copia `nav/centro-notificaciones`; arrastra `ui/indicador-badge` (#171).

### Fixed
- `Acordeon` (`navegacion/acordeon`): la altura y el caret se animan solo con `motion-safe:` y con la curva `ease-salida`, y el disparador muestra el anillo `FOCO`, como `Colapsable`. Re-copia `navegacion/acordeon` si usas la CLI (#163).
- En una celda de rejilla más alta que el control (p. ej. junto a un campo con ayuda de dos líneas), la ✕ de `EntradaFecha` y el caret de `Combobox` quedaban descentrados. La caja del control ya no se estira; en `Autocomplete`, `Buscador`, `Contrasena`, `EntradaDecimal` y `EntradaMonto` el control deja además de bajar al centro de la celda y queda a la altura de una `Entrada`; en `EntradaFechaHora` el aviso ya no se separa del control. **Cambia también en una fila `flex` sin `items-center`** (estirada por defecto): `Autocomplete`, `Buscador`, `Contrasena`, `EntradaDecimal` y `EntradaMonto` pasan de quedar centrados a alinearse arriba; para centrarlos, pon `items-center` en la fila. Con la CLI, vuelve a copiar `autocomplete`, `buscador`, `combobox`, `contrasena`, `entrada-decimal`, `entrada-fecha`, `entrada-fecha-hora` y `entrada-monto`.
- `Calendario` y `EntradaFecha`: un clic en un día del mes vecino visible lo elige (antes solo cambiaba de mes y hacía falta un segundo clic). Con la CLI, vuelve a copiar `calendario`.
- `ChipFlotante` (`patrones/chip-flotante`) con `pulso` y «reducir movimiento» daba un error de hidratación y el chip se quedaba encogido (escala 0,7). Ahora el servidor y el cliente pintan lo mismo y el chip salta a su tamaño final. Para tenerlo con la CLI, re-copia `patrones/chip-flotante` (#183).
- **`styles.css`**: la regla que detiene `shimmer` con «reducir movimiento» va ahora también dentro de `@utility shimmer` (shadcn 4.24.1), así que la heredan sus variantes (`hover:shimmer`, `md:shimmer`…). La clase `shimmer` sin variante ya se detenía.
- `PaginationEllipsis` (`ui/pagination`) dejaba «Más páginas» dentro de un nodo `aria-hidden`: el lector de pantalla no lo anunciaba. Ahora solo el icono es decorativo y el texto se cambia con `etiqueta`. Para tenerlo con la CLI, re-copia `ui/pagination`.
- `PaginationLink` con `href` (y `PaginationPrevious`/`PaginationNext`) se anunciaba como botón: ahora es un enlace. Como cualquier enlace, se activa con Enter y ya no con Espacio. Sin `href` sigue siendo un botón. Para tenerlo con la CLI, re-copia `ui/pagination`.
- `PieTabla` (`patrones/pie-tabla`): el «…» entre los números de página no decía nada útil al lector de pantalla. Ahora es decorativo y se anuncia «Más páginas», traducible con `textos.masPaginas`. Para tenerlo con la CLI, re-copia `patrones/pie-tabla` (#178).
- Con «reducir movimiento», `Sparkline`, `GraficoLineas` (trazo y área) y `GraficoDona` daban un error de hidratación: el servidor y el primer render del cliente no pintaban los mismos atributos. Ahora coinciden y la preferencia solo quita la animación. Para tenerlo con la CLI, re-copia `datos/trazo-animado` y `datos/grafico`.
- `Tabs` horizontal (`navegacion/tabs`): la pestaña `disabled` no se veía deshabilitada (ahora se atenúa, con cursor `not-allowed` y sin hover) y el panel no mostraba el foco al llegar con Tab (ahora lleva el anillo). Re-copia `navegacion/tabs` si usas la CLI (#169).

## [0.15.0] - 2026-12-22

### Added
- **`Colapsable`** (`navegacion/colapsable`): bloque plegable suelto con su propio disparador, para «Más filtros» o «Detalle técnico». Controlado (`abierto` + `onCambio`) o no (`defaultAbierto`), altura animada solo sin «reducir movimiento» y contenido montado al cerrar, así que no pierde lo escrito en sus campos (#123).
- **`EntradaHora`** (`formularios/entrada-hora`): hora que se teclea o se elige de una lista cada `paso` minutos. Valor `"HH:mm"` (o `"HH:mm:ss"` con `segundos`) en 24 h; `ciclo="12"` la muestra con a. m./p. m. traducibles sin depender del `locale`. Con `min`/`max`, `limpiable`, `nombre`, `textos`, `onInvalido` y el enlace con `Campo`.
- **`EntradaFechaHora`** (`formularios/entrada-fecha-hora`): `EntradaFecha` + `EntradaHora` con un solo valor `"YYYY-MM-DDTHH:mm"` en hora local, sin zona; `""` mientras falte una parte.
- **`GrupoAcciones`** (`ui/grupo-acciones`): botones de acción unidos con bordes compartidos, horizontal o `orientacion="vertical"`.
- **`BotonDividido`** (`ui/boton-dividido`): acción principal más un botón ▾ que abre un `Menu` (`menu`), con `etiquetaMas` traducible y `disabled` para los dos.
- **`SelectCampo multiple`** (`formularios/select-campo`): `valor` `string[]` y resumen traducible («3 seleccionados», `textoResumen`).
- **`Combobox multiple`** (`formularios/combobox`): chips quitables en una línea (`maxChipsVisibles`, por defecto 2, y «+N»), Retroceso quita el último, Escape cierra la lista sin vaciar la selección, `invalido`/`describidoPor` y el enlace con `Campo`. El modo simple no cambia. Con la CLI, vuelve a copiar `combobox` (arrastra `chip-quitable` y `lib/seleccion-multiple`).
- **`ChipQuitable`** (`formularios/chip-quitable`): chip de un valor con su botón para quitarlo.

## [0.14.0] - 2026-12-22

### Added
- **`Burbuja` y `BurbujaCharla`** (`patrones/burbuja`, `lib/charla`): globo de diálogo o nube de pensamiento para una escena con personaje, y una burbuja que charla sola: piensa (un `icono` y tres puntos), escribe la frase letra a letra y la deja quieta. Da `vueltas` vueltas a las frases (una, por defecto) y se queda quieta en la primera (o, tras un `avance`, en la que saltó); `Infinity` la deja en bucle y entonces la página debe ofrecer `pausada` (WCAG 2.2.2). Solo corre mientras se ve: se detiene fuera de pantalla, con la página oculta y con `pausada`. `avance` salta a la siguiente frase, la anuncia y da otra tanda. Sin JavaScript y con «reducir movimiento» se ve la primera frase completa (la que pinta el servidor). La región `aria-live="polite"` lleva siempre una frase entera: la primera y, después, la que se pidió con `avance`; la charla sola no la cambia. `VistaCharla` pinta un estado de `lib/charla` para manejar la charla desde fuera; `tiemposCharla` ignora las claves en `undefined`. Nuevo `CHARLA` en `lib/movimiento.ts` (piensa 1,3 s, 38 ms por letra, 2,8 s de pausa).
- **`ChipFlotante`** (`patrones/chip-flotante`): chip elevado que flota despacio sobre una ilustración, `destacado` con el acento pleno en los dos temas y un latido con cada `pulso`; quieto con «reducir movimiento». Nuevo `FLOTACION` en `lib/movimiento.ts` (10 px, 6 s).
- **Si usas la CLI y ya tienes `src/lib/movimiento.ts`:** `khipu add burbuja` y `khipu add chip-flotante` no lo sobrescriben (sin `--force` saltan los archivos que ya existen) y faltarían `CHARLA` y `FLOTACION`. Vuelve a copiarlo con `node cli/khipu.mjs add lib/movimiento --force`: así `--force` toca solo ese archivo (en `khipu add burbuja --force` pisaría también `lib/utils` y el resto de dependencias, con tus cambios locales).
- **`Campo` enlaza su error y su ayuda con el control** (`formularios/campo`, `formularios/campo-contexto`, `formularios/entrada`): `Campo` provee `{ id, invalido, describidoPor }` por contexto y el control cuyo `id` es el del campo recibe `aria-invalid` (con `error`) y `aria-describedby` (`<id>-error` o `<id>-ayuda`) sin pasar nada a mano. Lo leen `Entrada`, `AreaTexto`, `SelectCampo`, `EntradaFecha`, `Contrasena`, `Combobox`, `Casilla` y `EntradaDecimal`; lo que el control recibe por props manda y los ids de `describidoPor` se suman sin repetirse. Nuevos exports `useCampo()`, `useAtributosCampo()` (para un control propio) y `resolverAtributosCampo()`; `Entrada`, `AreaTexto` y `EntradaDecimal` aceptan `describidoPor`. Cambio aditivo: sin `Campo` nada cambia. `Entrada` y `AreaTexto` pasan a vivir en `formularios/entrada` (se siguen exportando desde `formularios/campo`); si usas la CLI (`khipu add`), vuelve a copiar con `--force` `formularios/campo` (sin `--force` conserva tu `campo.tsx` viejo, sin proveedor, y solo copia los archivos nuevos `campo-contexto` y `entrada`) y los controles que uses: `select-campo`, `entrada-fecha`, `contrasena`, `combobox`, `casilla` y `entrada-decimal`.
- **`CampoCodigo`** (`formularios/campo-codigo`, lógica en `lib/codigo-verificacion`): código de un solo uso en casillas (6 por defecto, `longitud`). Solo dígitos, `inputMode="numeric"` y `autoComplete="one-time-code"`; escribir avanza, Retroceso en una casilla vacía vuelve a la anterior, ←/→/Inicio/Fin mueven el foco y pegar el código entero en cualquier casilla las rellena todas. Controlado (`valor` + `onCambio`) o no (`defaultValor`), `onCompleto(codigo)` al llenarse, `name` para el envío nativo. Dentro de un `Campo` el error marca todas las casillas con `aria-invalid`; `textos` (`grupo`, `digito(posicion, total)`) traduce los nombres accesibles.
- **`BotonGoogle`** (`patrones/boton-google`, lógica en `lib/google-identidad`): el botón oficial de Google Identity Services. Carga `https://accounts.google.com/gsi/client` una sola vez por página, llama a `initialize` con `clientId` y a `renderButton` (claro → `outline`, oscuro → `filled_black`, ancho del contenedor entre 200 y 400 px) y entrega el ID token a `onCredencial`. Props `texto` (`"continue_with"`, `"signup_with"`, `"signin_with"`), `tema`, `forma`, `idioma`, `onErrorCarga` y `textos`. Sin `clientId` muestra un botón deshabilitado con un mensaje traducible; si el script no carga, «Reintentar con Google». La app debe permitir en su CSP `https://accounts.google.com/gsi/client` (`script-src`), `https://accounts.google.com/gsi/` (`frame-src`, `connect-src`) y `https://accounts.google.com/gsi/style` (`style-src`), y si envía `Cross-Origin-Opener-Policy`, usar `same-origin-allow-popups` (el botón no usa FedCM y Google responde desde una ventana emergente: con `same-origin` la ventana queda en blanco y `onCredencial` no se llama).
- **`MenuUsuario` muestra la foto de la cuenta** (`nav/menu-usuario`): `UsuarioMenu` gana `foto?: string`, que se pinta con `Avatar` (sin referrer) y cae a las iniciales si falta o no carga. `Avatar` (`ui/avatar`) acepta `referrerPolicy`. Si usas la CLI, vuelve a copiar con `--force` `nav/menu-usuario` y `ui/avatar`.
- **`Providers` acepta `temaPorDefecto`** (`"light"` | `"dark"` | `"system"`, por defecto `"system"`, como hasta ahora): el tema de quien todavía no eligió uno, para una app cuya marca se ve en claro. Lo aplica el script de next-themes antes de pintar, sin parpadeo; lo que la persona elige se guarda y le gana siempre. Si usas la CLI, vuelve a copiar `providers` (`khipu add providers --force`).
- **Escala display para páginas de marketing** (landing, registro público): tokens `text-display` (36 → 60 px, interlineado 1.05, 800, −0.025em) y `text-display-seccion` (28 → 42 px, 1.15, 700, −0.025em) en `theme.css`, fluidos con `clamp` (sin breakpoints en la app: el hero crece entre unos 482 y 1027 px de ancho y la sección entre unos 482 y 1025 px), y sus recetas `TITULO_DISPLAY` (el `h1` del hero) y `TITULO_DISPLAY_SECCION` (el `h2` de cada sección, con `text-balance`), que cortan las palabras largas en cualquier idioma (`wrap-anywhere`, con guion por `hyphens-auto` si el documento declara su `lang`) en `lib/estilos`. `cn` los trata como tamaños y `check:tipografia` los acepta. Úsalos con el color de la página: `cn(TITULO_DISPLAY, "text-foreground")`. Si usas la CLI, vuelve a copiar con `--force` `lib/estilos` y `lib/utils`, y actualiza `theme.css`.
- **`TextoEscritura`** (`patrones/texto-escritura`, `lib/escritura`): palabras que se escriben y se borran una tras otra, en bucle, dentro de una frase («Prepara tu ascenso de oficial / técnico / suboficial»). Sin JavaScript y con «reducir movimiento» se ve la última palabra completa y sin cursor (es la que renderiza el servidor, sin desajuste de hidratación); el ancho de la palabra más ancha queda reservado, así que el texto de alrededor no se mueve. Es decorativo (`aria-hidden`): quien lo usa da el texto completo aparte con `sr-only`. Cursor `bg-current` con `animate-caret-blink` de `tw-animate-css`. Nuevo `ESCRITURA` en `lib/movimiento.ts` (90 ms por letra, 50 ms al borrar, pausa de 1,2 s y de 2,5 s en la última); si usas la CLI, `khipu add texto-escritura` copia `lib/escritura` y el componente, pero conserva tu `lib/movimiento.ts` si ya existe (sin `ESCRITURA`, así que `lib/escritura` no compila): vuelve a copiarlo con `khipu add lib/movimiento --force` (la clave `lib/movimiento`, no el nombre: `movimiento` también es el componente `ProveedorMovimiento`). Solo toca ese archivo: no tiene dependencias.

### Changed
- `MenuUsuario` toma las iniciales de `Avatar`: un nombre de dos palabras da la inicial de cada una («Ana Torres» → «AT», antes «AN»); un correo o un nombre de una palabra no cambia.
- **`EntradaMonto` (`formularios/entrada-monto`) y `EntradaDecimal` (`formularios/entrada-decimal`) ya no adivinan, ni redondean, ni (el monto) borran el signo en silencio.** Antes «1,234» valía 1234, «2,500» 2500, «1,5,5» 155, «1.234» con 2 decimales 1.23, «1.5» en un entero 1 y, en `EntradaMonto`, «-50» se volvía 50. Ahora el campo queda inválido y `onCambio` recibe `null` en el acto, y el texto tecleado se conserva para corregirlo: lo ambiguo («1,234» y «2,500» con menos de 3 decimales, «1.234» con `decimales={0}») y el separador repetido sin grupos de 3 («1,5,5», «1,23,4») dan `textos.ambiguo`; más decimales de los permitidos («1.234» con 2, «1,5» con `decimales={0}») da `textos.decimales` y no se redondea; en `EntradaMonto`, un negativo («-50», «-0», «-») da `textos.negativo`. **Con 3 o más decimales la coma es decimal («7,899» = 7.899), y eso revierte la regla de #88 en `EntradaMonto`: con `decimales={10}` (un precio unitario) «1,180» valía 1180 y ahora vale 1.18, sin aviso; revisa los campos de precio de tu app.** No cambian «12,5», «1,5», «0,125» (con 3 decimales o más), «1.234,56», «1,234.56» ni «1,234,567». Si tu app leía `onCambio(valor)` como 1234, 1.23 o 50 para esos textos, ahora recibe `null` mientras el campo siga inválido; un padre que guarda `v ?? 0` o que ignora el `null` no borra el rechazo.
  - El aviso propio (`role="alert"`, id `<id>-aviso`, sumado a `aria-describedby`), el borde rojo y `aria-invalid` llegan al salir del campo o con Enter, no en cada tecla, y mientras haya rechazo el `<input>` lleva `setCustomValidity` con el aviso, así que la validación nativa de un `<form>` bloquea el envío (salvo con `<form noValidate>`: ahí usa `onInvalido` para no enviar). `onInvalido` emite `null` también al desmontarse el campo con un motivo visible. La raíz de los dos pasa de `flex` a `grid` con el aviso debajo. Si ya mostrabas tu propio mensaje, pasa `mostrarAviso={false}` y usa `onInvalido(motivo)` (`"ambiguo" | "decimales" | "negativo" | null`, solo cuando cambia lo que se ve, no por tecla) para ponerlo en el `error` de tu `Campo`.
  - Nuevas props opcionales: en `EntradaMonto`, `permitirNegativo` (acepta «-50» y comunica -50; «-0» vale 0), `invalido`, `describidoPor` (también las lee del `Campo`, #103), `textos`, `mostrarAviso` y `onInvalido`; en `EntradaDecimal`, `textos`, `mostrarAviso` y `onInvalido`.
  - Nuevos módulos: `analizarDecimal` en `lib/decimal` (texto a número sin adivinar) y `formularios/rechazo-decimal` (el estado del rechazo, compartido; `@internal`, no es API para controles propios). `parsearDecimal` e `interpretarEntrada` no cambian: `StepperNumerico` sigue con su regla anterior, y el signo de `EntradaDecimal` y del stepper (`-5` con `min=0`) va en #141.
  - No hay codemod: no es un cambio mecánico (cada app decide cómo reaccionar a `null`). Con la CLI, re-copia con `--force` `formularios/entrada-monto`, `formularios/entrada-decimal`, `formularios/rechazo-decimal`, `formularios/campo-contexto` y `lib/decimal`.

### Fixed
- `BotonGoogle` (`patrones/boton-google`) se quedaba en «Google no disponible» después de un fallo del script de Google aunque un intento posterior cargara: al mostrar el error se desmontaba el contenedor del botón oficial y no había dónde pintarlo. Ahora el contenedor sigue montado (oculto), el error ofrece «Reintentar con Google» (nuevo texto `reintentar` en `textos`; el `errorCarga` por defecto ahora invita a reintentar, y `noDisponible` queda solo para cuando falta `clientId`) y cambiar el tema, el texto, la forma o el idioma también reintenta. Si el `<script>` de Google que falló lo había puesto la app, el reintento lo reemplaza por uno nuevo en vez de esperarlo 10 s hasta agotar el tiempo. La secuencia cargar → pintar → avisar vive en `intentarBotonGoogle` (`lib/google-identidad`), que siempre avisa el resultado. Al reintentar, el foco del teclado pasa al marco del botón (`tabIndex={-1}`) en vez de caer al `<body>`, y una región `role="status"` fija, fuera del bloque que se oculta y vacía mientras se ve el error, anuncia «Cargando…». **Si traducías solo `noDisponible`**, traduce ahora también `errorCarga` y `reintentar`: en el error ya no se ve `noDisponible` y esos dos quedarían en castellano. Si usas la CLI, vuelve a copiar con `--force` `patrones/boton-google` y `lib/google-identidad`.

## [0.13.1] - 2026-12-08

### Fixed
- `SidebarNav`: al plegar el rail con su botón, el ítem activo quedaba fuera de la vista. Plegar abre los grupos colapsables con una transición de altura, y el activo se llevaba a la vista antes de que terminara; ahora se vuelve a llevar al terminar cada transición de altura (solo durante un segundo tras plegar, desplegar o cambiar de ruta, para no mover la vista cuando el usuario abre otro grupo). Lo mismo al llegar a una ruta de un grupo cerrado. Re-copia `nav/sidebar-nav` con la CLI.

## [0.13.0] - 2026-12-07

### Added
- **Modo acordeón en `SidebarNav`** (`nav/sidebar-nav`): prop `acordeon` (y `acordeonNav` en `SidebarContent`). Con ella queda a lo más un grupo colapsable abierto: abrir uno desde su título, o navegar a una ruta suya, pliega el que estaba abierto, y el estado recordado guarda ese único grupo; cerrar el abierto los deja todos cerrados. Si lo recordado de antes o varios `abiertoPorDefecto` traen más de uno, se muestra solo el de la ruta activa (o el primero). Evita que un menú largo con todos los grupos abiertos obligue a desplazarse. Sin la prop nada cambia. Re-copia `sidebar-nav`, `sidebar` y `lib/navegacion` con la CLI.

### Fixed
- El sidebar plegado en rail (`Shell rail="auto"`) ya no muestra la barra de desplazamiento nativa, que le quitaba 15 px a la columna de 64 y descentraba los iconos: se oculta y una sombra en el borde avisa que quedan ítems arriba o abajo (utilidad `sombras-desplazamiento`). Expandido, la barra es fina.
- `SidebarNav` lleva el ítem activo a la vista al cargar, al cambiar de ruta y al plegar o desplegar el rail; con decenas de ítems, plegado quedaba debajo del borde.
- En el rail, una línea fina separa cada grupo del anterior, ya que los títulos de grupo se ocultan.
- **`toast`** (`feedback/toast`): con un diálogo, sheet o drawer abierto, el aviso quedaba debajo de su fondo (`bg-overlay`) y se veía apagado, porque los dos usaban `z-50` y el portal del diálogo se monta después que el de los toasts. Un error al guardar dentro del diálogo pasaba desapercibido. La lista de toasts va ahora en `z-60`, sobre cualquier capa flotante del kit, y su botón de cerrar sigue respondiendo con el diálogo abierto. Re-copia `feedback/toast` con la CLI (`add toast --force`).

## [0.12.1] - 2026-12-06

### Fixed
- **`FilaVacia`** (`patrones/pie-tabla`): el mensaje de una tabla vacía no bajaba de línea, porque heredaba el `whitespace-nowrap` de `TableCell`. En una tabla angosta, como la de un teléfono con la prioridad de columnas, un mensaje largo («Todavía no registraste clientes…») la hacía desplazarse de lado. Ahora el mensaje baja de línea.

## [0.12.0] - 2026-12-05

### Added
- **Prioridad de columnas en `Table`** (`ui/table`): `TableHead` y `TableCell` aceptan `visibleDesde` (`"sm" | "md" | "lg" | "xl"`: 30, 40, 50 o 60rem de tabla) para ocultar una columna secundaria cuando la tabla es más angosta, medido por container query sobre el contenedor de la tabla y no por la ventana. `DatoPlegado` repite un dato de una columna oculta dentro de otra celda solo mientras esa columna no se ve. Así un listado en una tablet o un teléfono deja a la vista la columna principal y la de acciones en vez de desplazarse de lado.

### Changed
- **El contenedor de `Table` (`data-slot="table-container"`) es un container query (`@container/tabla`, `container-type: inline-size`)**: ya no toma su ancho del contenido. Dentro de un bloque con ancho propio (tarjeta, columna) no cambia nada; dentro de uno que se ajusta a su contenido (`w-fit`, `inline-block`) dale un ancho.
- **`ConfirmacionEnLinea` se acomoda en varias líneas cuando no cabe** (`patrones/confirmacion-en-linea`): la pregunta y los botones «Sí, revocar» / «Cancelar» bajan de línea (`flex-wrap`, alineados a la derecha) en vez de salirse de una columna de acciones angosta, como la de una tabla en el teléfono.

## [0.11.0] - 2026-12-01

### Added
- **`CodigoQR`** (`patrones/codigo-qr`): código QR como `<svg role="img" aria-label>` en línea, sin canvas ni red y sin `"use client"` (sirve desde un Server Component), pensado para el QR de enrolamiento de 2FA (`otpauth://…`). Props `valor`, `etiqueta` (nombre accesible), `tamano` (lado máximo en px, 192 por defecto; se redondea a px enteros por módulo: `floor(tamano / lado) · lado`), `nivelCorreccion` (`L` | `M` | `Q` | `H`, `M` por defecto) y `className`. Zona de silencio de 4 módulos dentro del SVG; fondo `--codigo-foreground` y módulos `--codigo`, oscuro sobre claro en los dos temas. Un `valor` que no cabe en un QR versión 40 lanza `RangeError("Data too long")` (2331 bytes con `M`): acótalo. Muestra siempre el secreto en texto junto al QR de 2FA. Exporta también `matrizQR`, `ladoEnPixelesQR`, `rutaModulosQR`, `ZONA_SILENCIO_QR` y el tipo `NivelCorreccionQR`. Nueva dependencia `uqr` 0.1.3 (fijada, sin dependencias propias); con la CLI, `khipu add codigo-qr` la pide instalar.
- **`EntradaMonto`** (`formularios/entrada-monto`): props `decimales` (2 por defecto, hasta 10) y `decimalesMinimos` (2 por defecto). Con `decimales={10}` el campo conserva lo que se teclea hasta 10 decimales (un precio unitario de SUNAT admite `An..12,10`) en vez de redondearlo a 2 en cada pulsación, y sin foco muestra el valor con al menos `decimalesMinimos` decimales sin cortar los demás (118 → «118.00», 118.5 → «118.50», 100.123456 → «100.123456»). Con los valores por defecto, un importe sigue siendo de 2 decimales.
- **`StepperNumerico`** (`formularios/stepper-numerico`): prop `decimales` (10 por defecto, hasta 10, `0` = enteros; **para conteos enteros, como días o cupos, usa `decimales={0}`**), Inicio/Fin (llevan a `min`/`max`), Mayús+↑/↓ (paso ×10) y Alt+↑/↓ (paso ÷10).
- `lib/decimal`: `textoConDecimales`, `moverValor`, `acotarDecimales`, `valorFinito`, `admiteNegativos`, `acotarAlMinimo`, `pasoConModificadores`, `MAXIMO_DE_DECIMALES` y la opción `comaEsMiles` de `parsearDecimal` e `interpretarEntrada`.
- **`ProgresoLineal`** (`feedback/progreso`): las props opcionales `textoAccesible` y `nombreAccesible`. `textoAccesible` es lo que anuncia el lector de pantalla en lugar del porcentaje («12 de 30 documentos»): se pasa a la raíz de base-ui como `getAriaValueText` (antes no había cómo, y se anunciaba «0 %»); sin él se anuncia el porcentaje como hasta ahora. `nombreAccesible` pone el `aria-label` cuando no hay una `etiqueta` visible que dé el nombre. El `<span role="presentation">` que base-ui pone en el valor se conserva.
- Los textos en castellano que seis componentes escribían a mano llegan ahora por una prop opcional, con el castellano como valor por defecto (sin pasarla no cambia nada; una app en otro idioma la traduce):
  - **`ConfirmacionEnLinea`**: `textoCancelar` (por defecto «Cancelar»).
  - **`BotonCopiar`**: `textoCopiado` (por defecto «Copiado»); con `etiqueta`, el texto visible es `titulo` y no un «Copiar» fijo.
  - **`Spinner`**: `etiqueta` (por defecto «Cargando»), el `aria-label` del indicador.
  - **`Banner`**: `etiquetaCerrar` (por defecto «Cerrar aviso»).
  - **`PopoverHeader`**: `etiquetaCerrar` (por defecto «Cerrar»).
  - **`EntradaMonto`**: `etiquetaMoneda` (por defecto «Moneda»), el nombre del selector de moneda.

### Changed
- **`ConfirmacionEnLinea`** (`patrones/confirmacion-en-linea`): el disparador («Revocar») deja de ser texto rojo suelto y pasa a ser el mismo botón neutro que las demás acciones de una fila (`ACCION_SECUNDARIA`, `h-control`, con su ícono). El rojo queda solo en el botón que confirma («Sí, revocar», `BOTON_DESTRUCTIVO`), y «Cancelar» es neutro (`ACCION_SECUNDARIA`). La API no cambia: mismas props. Los tres botones usan ahora las recetas del kit (píldora, `not-disabled:hover:`, sin `pointer-events-none`) en vez de una clase local.
- **`EntradaMonto` con foco muestra el mismo número que sin foco, con los mismos ceros** (118.50, no 118.5) y sin separador de miles, para editarlo: antes, al enfocar, `118.00` pasaba a `118` y el campo cambiaba de formato. Afecta a todos sus usos.
- **`EntradaMonto` lee una coma seguida de exactamente 3 dígitos como separador de miles también con `decimales >= 3`** («1,180» = 1180), porque es dinero y sin foco muestra «1,180.00»; con cero delante o con otra cantidad de dígitos sigue siendo decimal («0,125», «1,5», «1,1805»). Es la regla de siempre de los importes: un precio de 3 decimales con coma («1,125») se lee 1125, así que se escribe con punto. La ambigüedad de fondo es la de la issue #82.
- **`StepperNumerico` deja de ser un `NumberField` de base-ui y pasa a ser un campo de texto con rol `spinbutton`** (mismos botones −/+ con `etiquetaDisminuir`/`etiquetaAumentar`, ahora con `aria-controls`; ↑/↓, Inicio/Fin y Mayús/Alt con las flechas; `min`/`max`; el foco queda en el campo tras pulsar ± con un mouse, y no con el dedo o un lápiz, para no abrir el teclado del móvil en cada toque; `aria-valuenow` redondeado y `aria-valuetext` con el texto que se ve; misma apariencia). Acepta `,` o `.` como decimal con las mismas reglas que `EntradaDecimal`, y `paso="any"` se conserva (vale 1 en las flechas). **Cambios de lectura y de formato:** con `decimales >= 3` (el valor por defecto es 10) una coma seguida de 3 dígitos es decimal («1,500» = 1.5; antes, con el locale `en-US` de base-ui, valía 1500: para conteos enteros pasa `decimales={0}`, con el que «1,500» vale 1500), y **ya no muestra separador de miles** (1500, no «1,500»). Lo que no se conserva de base-ui: la rueda del mouse sobre el campo, el botón que repite al mantenerlo pulsado y el paso grande y chico configurables (Mayús y Alt valen ×10 y ÷10 del `paso`). El ancho del campo sigue al texto (hasta 10 rem) con el atributo `size`.

### Fixed
- `docs/design-system.md`, «Botón deshabilitado + hover»: la regla decía que toda receta debía llevar `disabled:pointer-events-none`; desde #83 y #84 es al revés (`not-disabled:hover:`, sin `pointer-events-none`).
- Todo lo que se pulsa lleva `cursor: pointer`, y deshabilitado `not-allowed`. El preflight de Tailwind 4 deja `cursor: default` en los botones y el kit no lo reponia: la capa base (`styles/theme.css`) lo repone ahora una vez para `button`, `summary`, `select`, `a[href]`, los `input` de boton, casilla, radio y archivo, y los roles `button`, `tab`, `menuitem`, `menuitemcheckbox`, `menuitemradio`, `option`, `radio`, `checkbox`, `switch` y `combobox` (no el `<input role=combobox>` de `Combobox` y `Autocomplete`, que conserva el cursor de texto; `CAMPO` lleva `cursor-text`). Los items de `Menu`, `Select`, `Combobox`, `Autocomplete` y `SelectorContexto` dejan de forzar `cursor-default`.
- Un deshabilitado ya no lleva `pointer-events-none` (`Button`, `DESHABILITADO` y las recetas de accion, items de `Menu` y `Select`): con el, `not-allowed` nunca se veia y el navegador no mostraba el `title` con el motivo del bloqueo. Un enlace con `aria-disabled` si lo conserva.
- `StepperNumerico` leía «1,5» como 15 (la coma era el separador de miles del locale `en-US`): la cantidad `1,5` se enviaba como 15 y el subtotal salía diez veces mayor. Ahora «1,5» vale 1.5 y «1.180,50» vale 1180.5, igual que en `EntradaMonto` y `EntradaDecimal`.
- `StepperNumerico` mostraba el valor cortado a 3 decimales (0.123456 se veía «0.123») aunque entregaba el completo, y no acotaba a 10 decimales (que el backend rechaza). Lo que se ve es lo que entrega, con tope de `decimales`, nunca en notación exponencial ni con restos de coma flotante (`0.1 + 0.2` se ve «0.3»).
- `ajustarDecimal` alteraba números que ya cabían en `decimales`: con 10 decimales, «262144.03» se entregaba como 262144.0300000001 (multiplicar por 10^decimales y dividir redondea en coma flotante), y con 12 enteros y 10 decimales perdía cifras. Un número con a lo más `decimales` decimales se devuelve tal cual; solo se redondea el que tiene más.
- Un `NaN` en `valor` ya no deja `aria-valuenow="NaN"` ni arriesga un bucle de renderizado, y un `NaN` en `decimales` ya no lanza `RangeError` en `EntradaMonto` (cae a 2, o a 10 en el stepper).
- En `StepperNumerico`, con `min` negativo o sin `min` se pueden teclear negativos igual que con ↓ (antes ↓ bajaba de 0 a −1 pero teclear «2» tras «-1» daba 12).
- Límite que se mantiene: un `number` guarda unas 15 a 17 cifras significativas, así que con 12 enteros y 10 decimales a la vez el valor entregado se redondea.
- El `hover:` de las recetas de boton (`BOTON_*`, `ACCION_*`) y de `buttonVariants` solo aplica con el control habilitado (`not-disabled:hover:`): sin `pointer-events-none`, un boton deshabilitado volvia a cambiar de fondo al pasar el mouse. `not-disabled:` y no `enabled:` para que un enlace con `buttonVariants` (que no tiene `:enabled`) conserve su hover.

## [0.10.0] - 2026-11-17

**Notas de actualización (0.9.0 → 0.10.0)**
- **Tipos:** `TextosPieTabla` (y `TextosTablaDatos`, que lo extiende) gana `paginacion`, `primera` y `ultima`: son obligatorios en el tipo, así que quien tipa un objeto completo de textos debe añadirlos (con `Partial` no hace falta).
- **Comportamiento:** `EntradaMonto` ya no quita las comas al teclear: «1,5» vale 1.5 (antes 15), «12,5» vale 12.5 (antes 125) y «1,234» vale 1234 (coma de miles). `PieTabla` sin `onPorPagina` ya no pinta el selector de filas.
- **Tests:** los botones Anterior/Siguiente/extremos de `PieTabla` sin destino usan `aria-disabled` y no `disabled`: `toBeDisabled()` de jest-dom ya no coincide; usa `toHaveAttribute("aria-disabled", "true")`.
- **Un solo `ToastProvider` por app** (ahora comparten el almacén del módulo; con dos, cada aviso sale dos veces).
- **pnpm 10 o posterior:** bloquea el script `prepare` de las dependencias de git, así que faltarían `dist/` y `registry/registry.json`: aprueba la compilación (`pnpm approve-builds`). Con npm y pnpm 9 corre solo.
- **Si usas la CLI (`khipu add`)** vuelve a copiar con `--force` los módulos que ya tenías y cambiaron: `feedback/toast`, `formularios/entrada-monto`, `datos/grafico`, `datos/kpi`, `patrones/metricas`, `patrones/pie-tabla`, `patrones/pill-estado`, `navegacion/tabs`, `ui/selector-por-pagina`, `apariencia-opciones`, `lib/escala-grafico`, `lib/estilos`, `lib/navegacion` y `lib/paginacion`; los módulos nuevos que arrastran (`lib/decimal`, `lib/cola-toast`, `patrones/metricas-desplazable`…) los copia sola. El registro ya no está en git: `khipu-ds list`/`add` lo calcula en memoria si falta.
- **Cambios de apariencia sin cambio de API:** `Tabs estilo="segmentado"` ya no se parte en filas en móvil (se desplaza), `PieTabla` envuelve su paginación en `<nav>` y `Chip tono="acento" solido` en oscuro ya no es idéntico al tenue (detalle en «Changed»).

### Added
- **`khipu-ds verificar`** (`cli/verificar.mjs`): guardas de diseño para apps consumidoras. Grupos `tipografia` (escala con nombre, mayúsculas, tracking), `alturas` (`h-N`/`size-N` sobre recetas y controles), `estilos` (nuevo: valores arbitrarios `[...]`, colores hex/rgb/hsl/oklch, paleta de Tailwind y `text-white/black`, `z-*`, sombras y radios fuera de la escala, `duration-*`, `style={{}}` visual y `font-mono` en montos con `--monto <regex>`) e `iconos` (otras librerías distintas de Phosphor). Opciones `--dir`, `--baseline`/`--base` (deuda por archivo + regla + coincidencia que solo puede bajar, con rutas relativas al archivo de baseline; `--inicializar`, `--podar`, `--estricto`, `--mover`; poda y modo estricto solo sobre lo que la corrida vio), `--ignorar`/`--incluir` (por defecto ignora `node_modules`, `.next`, tests y mocks) y exención por comentario `// <grupo>-ok[: regla]`, contada y guardada en la baseline. Sale con `1` y `archivo:línea` si hay violaciones nuevas. Ver README §Verificar tu app.
- `khipu-ds verificar` lee los comentarios con un autómata de strings (un `/*` en `accept="image/*"` no esconde código), permite las variables CSS del kit y de base-ui en `prefijo-(--x)`, y `--mover` acepta carpetas.
- `cli/reglas.mjs`: las reglas de tipografía y de alturas viven en un solo sitio y las comparten la CLI y `check:tipografia`/`check:alturas` del kit.
- **`EntradaDecimal`** (`formularios/entrada-decimal`): número tecleado (cantidades, precios, descuentos, pesos, %). Conserva el texto mientras tiene el foco (se puede escribir «12,» o «1.» y vaciar el campo; si el padre guarda `v ?? 0`, ese `0` no pisa lo escrito, mientras que un valor externo distinto sí se aplica), acepta `,` o `.` como decimal, comunica el número en cada cambio (`null` si está vacío) acotado a `max` y redondeado a `decimales` (`0` = entero, teclado numérico), normaliza y acota a `min` al salir, refleja un `valor` que cambia desde fuera, mide `h-control` con cifras `tabular-nums`; `sufijo` (con `id`, enlazado por `aria-describedby`), `alinear`, `invalido`, `aria-label`. Va dentro de `Campo`. Nuevo `lib/decimal` (`parsearDecimal(texto, decimales)`, `limpiarTextoDecimal`, `ajustarDecimal`, `textoDeDecimal`, `interpretarEntrada`, `esNormalizacionDelTexto`) con las reglas de separadores (ver `docs/design-system.md`).
- **Gráficos** (`datos/grafico`, todo opcional y sin cambiar a quien no lo usa): `GraficoBarras apiladas` (una barra por categoría con las series una sobre otra; la escala cubre la suma, el tooltip añade el total y `textoTotal` lo traduce), `GraficoLineas area` (relleno tenue bajo cada línea, con el token del trazo) y `Serie.discontinua` (línea a guiones para metas y proyecciones, también en la leyenda), y el componente nuevo `GraficoDona({ partes, centro, titulo, formato, etiquetadoPor, etiqueta, descripcion, tamano, plano })`: hasta 5 partes con el pastel de la paleta y su borde `--chart-trazo-*`, leyenda con valor y porcentaje, que van también en el `<title>` de cada sector y en el `<desc>`. Sin colores fijos: solo tokens del kit.
- `GraficoLineas` gana `etiqueta`, `etiquetadoPor`, `descripcion` y `plano` (como `GraficoBarras`): nombre y resumen accesibles, y cada categoría lleva en su `<title>` los valores de todas las series. Las animaciones nuevas (área, dona) respetan «reducir movimiento».
- **Métricas:** `pie` en `TarjetaMetrica`, `Metrica` y `Kpi` (banda inferior con `border-border/60`: contenido libre o un par `{ etiqueta, valor }` con la etiqueta a la izquierda y el valor a la derecha), `valorConTono` en `Metrica` y `Kpi` (valor y `ayuda` en el color de texto del `tono`), `Kpi sufijo` y `Kpi ayuda`, y `FilaMetricas desplazable` (bajo `md` una fila con scroll horizontal y snap, tarjetas de al menos 11 rem, `role="region"` con `aria-label` —`etiqueta`, por defecto «Métricas»— y `tabIndex=0`). `TEXTO_TONO` y el tipo `PieMetrica` se exportan de `patrones/metricas`.
- `GraficoDona textos.otros`: con más de 5 partes las últimas se agrupan en «Otros» y el porcentaje es sobre el total completo (antes se descartaban en silencio). `ORDEN_COMPOSICION`, `filasDeCategoria` y `agruparPartes` en `lib/escala-grafico`. `check:contraste` mide ahora la distancia entre series contiguas de una composición y los pares de `valorConTono`.
- `GraficoLineas` y las barras apiladas tienen un `<desc>` por defecto (por serie: de dónde a dónde y máximo; por categoría: series y total). `FilaMetricas desplazable` solo es parada de Tab mientras desborda (`patrones/metricas-desplazable`, cliente).
- App de ejemplo: la galería muestra las barras apiladas, el área con meta a guiones, la dona y la fila de KPI desplazable con pie.
- **`CentroNotificaciones`** (`nav/centro-notificaciones`): la campana de la top bar con un panel (`Popover`) de notificaciones. Todo son datos de la app: `notificaciones: Notificacion[]` (`id`, `titulo`, `descripcion?`, `fecha` ISO en hora de Lima, `tono?`, `icono?`, `href?`, `leida`), `onLeer(id)`, `onLeerTodas()`, `verTodas?`, `textos?` (`Partial<TextosNotificaciones>`; `TEXTOS_NOTIFICACIONES_ES`) y `locale?`. Disparador `size-control` con `aria-label` «Notificaciones, 3 sin leer» y un punto si hay sin leer; panel de 360 px (ancho completo bajo `md`) nombrado por su título, con `ScrollArea` desde 5 notificaciones y `EstadoVacio` si no hay ninguna. Cada fila es un enlace (con `href`), un botón que la marca en el sitio (sin `href` y sin leer) o texto; las sin leer llevan punto y «Sin leer» para el lector de pantalla. El `href` solo se acepta si es una ruta de la app o `http(s)` (`hrefNotificacionSeguro`). `Notificacion.acciones` (botones o enlaces bajo la fila, fuera de su enlace) y `categorias` + `Notificacion.categoria` (filtro con contadores). Teclado: Enter/Espacio abre, Tab recorre, Esc cierra y devuelve el foco a la campana; al marcar como leída el foco queda en su fila y tras «Marcar todas» en el título. No usa `usePathname`. `PanelNotificaciones` y `ContenidoNotificaciones` (el contenido) también son públicos, pero solo dentro de un `Popover`.
- **`TabsRuta`** (`navegacion/tabs-ruta`): pestañas que son rutas. Una `<nav aria-label>` con una lista de `next/link` y `aria-current="page"` en la ruta actual (con `usePathname`; coincidencia por segmento, `exacto` por item y, si coinciden varias, gana la de href más largo: `indiceActivoRuta`), no `role="tablist"`. `items: { href, etiqueta, contador?: number | string, tonoContador?, exacto? }[]`, `etiqueta` y `estilo: "linea" | "segmentado"`, con el mismo aspecto que `Tabs` (contador incluido, con tono `ok`/`aviso`/`info`/`neutro`). En móvil se desplaza en horizontal y centra la pestaña activa. **Con `cacheComponents` (Next 16)** va dentro de `<Suspense>`, igual que `SidebarNav`, `TopBar` y `BarraInferior`.
- `lib/navegacion`: `indiceActivoRuta`, `desplazamientoCentrado`, `hrefNotificacionSeguro`, `etiquetaBotonNotificaciones` y `TEXTOS_NOTIFICACIONES_ES`, sin `"use client"` (un Server Component puede llamarlos). `lib/estilos`: `PESTANA_LINEA_BASE` y `CONTADOR_PESTANA`, las recetas de pestaña subrayada y contador que comparten `Tabs` y `TabsRuta`.
- App de ejemplo: la galería muestra las dos piezas y `/ejemplo/series` es la segunda ruta de la demo de `TabsRuta`.
- **`PillEstado tono="info"`**: pill azul informativa (`bg-info text-info-foreground`, punto `bg-info-foreground`) con los tokens `--info*` que ya existían, para el estado que no es ni «ok» ni «borrador» (enviada, en revisión). Nuevo tipo `TonoPill` (`Tono | "info"`); `Tono` no cambia.
- **`Chip tono` y `Chip solido`**: `tono` (`neutro` por defecto, el gris de siempre | `ok` | `aviso` | `error` | `info` | `acento`; tipo `TonoChip`) y `solido` (relleno pleno en vez de tenue). Sin props el chip es idéntico. `check:contraste` mide los pares nuevos (chip sólido invertido y punto de la pill info) en las 20 combinaciones.
- **`PieTabla`/`SelectorPorPagina` `opciones`**: tamaños de página propios (por defecto 10, 20, 50); el valor actual siempre aparece marcado, insertado ordenado si no estaba. Helper `opcionesPorPagina(opciones, actual)` en `lib/paginacion`.
- **`PieTabla extremos`**: botones «Primera página» y «Última página» (nombres traducibles con `textos.primera`/`textos.ultima`).
- **`Tabs` contador con tono y texto, y `etiqueta`.** `TabItem.contador` pasa de `number` a `number | string` (el número se pinta tal cual, el texto verbatim) y `TabItem.tonoContador` (`TonoContadorTab`, ahora en `lib/estilos`) usa el vocabulario de estado de `PillEstado`/`Chip`: `ok` | `aviso` | `error` (rojo) | `info` (azul informativo) | `acento` | `neutro`, con la misma receta que `TabsRuta` (`CONTADOR_PESTANA` + `colorContadorPestana`, que reemplaza el mapa privado de `TabsRuta`). `Tabs etiqueta` es el `aria-label` del `tablist`. Nuevos `DESPLAZABLE_X` (`lib/estilos`), `centrarEnContenedor`, `centrarActiva` y `SELECTOR_PESTANA_ACTIVA` (`lib/navegacion`).
- **`toast` imperativo** (`feedback/toast`): `toast.ok | aviso | error | info | promise | cerrar` se llama desde cualquier parte, sin hooks (manejadores, renderizadores de columna, funciones sueltas); mismas firmas que `useToast()`, que ahora devuelve ese mismo objeto. Va sobre un almacén del módulo (`createToastManager` de base-ui) al que se suscribe `ToastProvider`. Antes de que el proveedor se monte las llamadas esperan en una cola de 5 (`lib/cola-toast`, se descartan las más antiguas); durante el SSR de un componente cliente no hacen nada, para no filtrar avisos entre peticiones (`toast` es código de cliente: desde un Server Component o una server action no se puede llamar). `error` es `priority: "high"` (`role="alert"`, assertive) y el resto polite. El visor se centra bajo `md` y queda abajo a la derecha desde `md`, siempre sobre `--khipu-reserva-inferior`. Las llamadas devuelven el id del aviso (`cerrar(id?)`, sin id cierra todos).

### Changed
- `check:tipografia` ahora también rechaza `text-3xl`/`text-4xl` y los tamaños con variante (`md:text-lg`), y `check:alturas` rechaza `h-(--x)`/`size-(--x)`; `[&_svg]:size-4` (el icono, no el control) sigue permitido.
- Dona y barras apiladas: segmentos separados por un hueco de 2 px y colores en `ORDEN_COMPOSICION` (en oscuro `destacado` y `acento-3` eran casi iguales). La banda `pie` va al fondo de la tarjeta (`mt-auto`) y comparte el relleno con ella por variables CSS (`--metrica-px`/`--metrica-pb`).
- `Metrica ayuda` pasa a ser opcional: sin ella no se pinta la fila de ayuda. Las pruebas de `grafico` se ajustaron a la estructura nueva (la rejilla sigue continua; solo las series `discontinua` llevan guiones).
- `Tabs estilo="linea"`: el anillo de foco de la pestaña ahora va hacia dentro (`ring-inset`): la fila recorta (`overflow-x-auto`) y el anillo con separación se cortaba. La receta se movió a `lib/estilos` (`PESTANA_LINEA_BASE`, con la regla de iconos de 16 px de 0.9.0, y `CONTADOR_PESTANA`).
- `PieTabla onPorPagina` pasa a ser opcional: **sin él ya no se pinta el selector de filas** (antes mostraba un control que no hacía nada). Quien lo pasa, no nota cambios.
- `PieTabla` en móvil: bajo `sm` los números de página se sustituyen por «pág. / total» y la fila hace wrap (antes la paginación se recortaba dentro de una tarjeta a 360–412 px). Anterior/Siguiente/extremos sin destino usan `aria-disabled` en lugar de `disabled` (el foco ya no cae al `<body>` en el límite). **En los tests, `toBeDisabled()` de jest-dom ya no coincide con estos botones: usa `toHaveAttribute("aria-disabled", "true")`.** El contador móvil es visible `aria-hidden` más un texto solo para lector de pantalla («Página 3 de 24», traducible con el `textos.paginaDeTotal` opcional) dentro de una región `aria-live="polite"`.
- `porPaginaValido(valor, opciones?)` acepta las opciones de `PieTabla` (por defecto 10, 20, 50: sin cambios).
- `Chip tono="acento" solido` en oscuro usa `bg-acento text-acento-texto` (antes era idéntico al tenue).
- `PieTabla` envuelve la paginación en `<nav aria-label>` (`textos.paginacion`, «Paginación»). Con los valores por defecto, el marcado cambia en tres cosas: la `<nav>`, la fila con `flex-wrap` y el contador «pág. / total» bajo `sm` (los números pasan a `hidden sm:flex`).
- **Aviso de tipo:** `TextosPieTabla` (y `TextosTablaDatos`, que lo extiende) gana `paginacion`, `primera` y `ultima`, obligatorios en el tipo: quien tipa un objeto completo de textos debe añadirlos (quien pasa `Partial`, no). Con la CLI (`khipu add`), vuelve a copiar `pill-estado.tsx`, `pie-tabla.tsx`, `selector-por-pagina.tsx` y `lib/paginacion.ts`.
- `registry/registry.json` ya no está en git: lo genera `prepare` (al instalar el paquete, `npm ci` o `npx github:…`) y `npm run registry:build`, y su contenido sale de recorrer `src/components/**` y `src/lib/*.ts`. La CLI (`khipu-ds list`/`add`) lo calcula en memoria si falta en un clon sin instalar; el archivo ya no lleva `generatedAt`. Con **pnpm 10 o posterior** hay que aprobar el script `prepare` de las dependencias de git (`pnpm approve-builds`) o faltarán `dist/` y el registro.
- **`TabsRuta tonoContador`**: `info` pasa a ser el azul informativo (`bg-info`) como en `PillEstado`/`Chip`; el color anterior de `info` (`bg-accent`, el acento de la paleta) se llama ahora `acento`, y se añade `error`. `TabsRuta` aún no tenía versión publicada.
- **`Tabs estilo="segmentado"` ya no se parte en 2–3 filas** en un teléfono: `SEGMENTADO` es `flex-nowrap` y la caja (34 px) se desplaza en horizontal sin barra a la vista (`DESPLAZABLE_X`, la misma receta que la fila `linea` y `TabsRuta`, que ahora también contiene el desplazamiento en el eje horizontal con `overscroll-x-contain` y deja un margen de foco `scroll-px-1`).
- `Tabs` lleva `min-w-0` en el Root (si no, dentro de un grid o flex se ensancha hasta el ancho de todas las pestañas y no desborda).
- Los segmentos (`SEGMENTO_BASE`, también en `TabsRuta segmentado`) dibujan el anillo de foco hacia dentro (`focus-visible:ring-inset`) para que la caja desplazable no lo recorte.
- `Tabs` centra la pestaña activa dentro de su lista al montar y cada vez que cambia (con `valor` o sin él), como ya hacía `TabsRuta`.
- **Si usas la CLI (`khipu add toast`)** se copia también `lib/cola-toast`. `useToast()` ya no exige estar dentro de un `ToastProvider` (sin él, los avisos esperan en la cola). **Un solo `ToastProvider` por app:** ahora comparten el almacén del módulo, así que con dos cada aviso sale dos veces (antes cada uno tenía el suyo); en desarrollo se avisa en consola.
- `toast.promise` ya no tumba la app: base-ui cambia el tipo del aviso a `loading`/`success`, que el visor no conocía (React #130, también en 0.8.0). `loading` se pinta con `Spinner` y tono info, `success` como ok y un tipo desconocido como info. La promesa que devuelve no deja un rechazo sin capturar.

### Fixed
- **`EntradaDecimal decimales={0}` (campos enteros) lee el punto de miles:** «1.500» vale 1500, «12.000» vale 12000 y «1.500.000» vale 1500000 (antes «1.500» se leía 1.5 y se truncaba a 1). Un punto suelto con otra forma («1.5», «0.500») sigue siendo decimal y se trunca como siempre; con 1 o más decimales no cambia nada (la excepción de miles sigue siendo solo de la coma: «1.250» = 1.25, «1,250» = 1250). `parsearDecimal(texto, decimales)` aplica la regla.
- **`EntradaMonto`: «12,5» daba 125.** El campo quitaba las comas al teclear (`replace(/[^\d.]/g, "")`). Ahora usa el parser de `EntradaDecimal`: `,` y `.` valen como decimal («12,5» = 12.5) y con los dos a la vez el último es el decimal y el otro agrupa miles («1.234,56» y «1,234.56» = 1234.56; «1.234.567,89» = 1234567.89). **Regla exacta de un separador suelto:** es decimal («12,5», «12,50», «0,125», «1,23»), salvo que sea una coma seguida de exactamente 3 dígitos, con una parte entera de 1–3 dígitos que no empieza por 0, en un campo de menos de 3 decimales (`EntradaMonto` siempre; `EntradaDecimal` con `decimales` 0–2): entonces es de miles («1,234» = 1234, «2,500» = 2500, «15,000» = 15000; un punto suelto sigue siendo decimal: «1.250» = 1.25), para que un importe que se ve en pantalla como `1,234` no se registre como 1.23. Con `decimales >= 3`, «1,234» = 1.234. Un mismo separador repetido solo agrupa miles. **Cambio de comportamiento:** quien tecleaba `1,5` obtenía 15 y ahora 1.5. La API no cambia.
- La app de ejemplo ya no depende de la red para compilar (#65): las fuentes se sirven con `next/font/local` desde `src/app/fonts` (woff2 `latin` de Inter, JetBrains Mono, Plus Jakarta Sans, Manrope, DM Sans y Figtree, todas variables, con su licencia SIL OFL) en lugar de `next/font/google`, que las descargaba en cada build y rompía la CI de forma intermitente. Mismas variables CSS (`--font-sans`, `--font-mono`, `--fuente-*`) y mismo aspecto en la galería; JetBrains Mono se declara con peso `100 600` para que `font-bold` se siga pintando como 600, como antes. Diferencia conocida: solo se incluye el subconjunto `latin`, así que los caracteres de `latin-ext` (p. ej. Ł ř Ş ₡ ₲) usan la fuente de respaldo (añadirlos costaría ~165 KB). Los archivos no van en el paquete publicado (`files` no incluye `src/app`): quien quiera las mismas fuentes las copia del repositorio o de `@fontsource-variable/*`.

## [0.9.0] - 2026-11-17

### Added
- **`Tabs` como tira sola**: sin `children` ni `paneles` el componente no monta ningún `Panel`. Antes montaba uno por pestaña, vacío, con `pt-4` (16 px de hueco bajo la tira) y con `aria-controls` hacia un panel sin contenido. Ahora la tira es solo `role="tablist"` + `role="tab"` con `aria-selected` (sin `aria-controls`), y el contenido lo pinta la app fuera, con `valor`/`onCambio` (controlado) o `defaultValor`. Prop opcional `controla` (id de la región de contenido de la app, con `role="tabpanel"`): va como `aria-controls` en cada pestaña de la tira sola. La galería lo muestra.
- Las recetas de pestaña (`PESTANA_LINEA` de `Tabs estilo="linea"` y `SEGMENTO_BASE` de `lib/estilos` para `"segmentado"`) fijan el tamaño del icono: `[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`, la misma regla que `ui/button`. Un icono con su propio `size-*` lo conserva.

### Changed
- **Los iconos de las pestañas ahora miden 16 px** (`size-4`) en `linea` y `segmentado`, y también en la receta exportada `SEGMENTO` (que incluye `SEGMENTO_BASE`). Para otro tamaño usa `size-*` en el icono (no `h-*`/`w-*`, que no desactivan la regla).
- Compatible hacia atrás: con `children` o `paneles` el marcado es el mismo de 0.8.0 salvo la regla de iconos en la clase de cada pestaña. **Si usas la CLI (`khipu add`) vuelve a copiar `lib/estilos.ts` y `navegacion/tabs.tsx`.** Quien pasaba `className="size-4"` a los iconos de una pestaña puede quitarlo.

## [0.8.0] - 2026-11-17

### Added
- **Rail del sidebar** (`Shell rail="auto" | "nunca"`, por defecto `"nunca"`: sin cambios). Con `"auto"` el sidebar se pliega a **64 px** entre 768 y 1279 px: ítems de solo icono con `Tooltip` a la derecha (el nombre sigue en el DOM como texto para el lector de pantalla), sin títulos de grupo, grupos colapsables aplanados (abiertos y sin `inert`), la marca reducida a su icono, el chip y el pie ocultos y `SelectorContexto` y `MenuUsuario` reducidos a su avatar (sus menús se abren a la derecha con ancho propio). Lo decide CSS con la variante nueva `rail:` (`styles/theme.css`, solo dentro de `[data-khipu-rail="auto"]`), así que no hay parpadeo de hidratación; un `ProveedorRail` (`nav/rail`) solo informa del estado a lo que cambia de comportamiento (tooltips, `inert`, ancho de los menús). `BotonRail` (en la cabecera de `SidebarContent`; `aria-expanded`, `aria-controls`, «Contraer menú»/«Expandir menú» traducibles con `SidebarContent textosRail`) alterna entre rail y expandido en cualquier ancho desde md; la elección se guarda en `localStorage["khipu-sidebar-rail"]` (`"rail" | "expandido"`, `lib/rail`: `CLAVE_RAIL`, `leerPreferenciaRail`, `guardarPreferenciaRail`, `railEfectivo`; todo en `try/catch`) y `ScriptDiseno` la copia a `<html data-rail>` antes del primer pintado. Sin `ScriptDiseno` en el `<head>` se aplica tras montar.
- **`BarraInferior`** (`nav/barra-inferior`): navegación inferior del móvil (≤ 767 px; `md:hidden`) que reemplaza a la hamburguesa. `items: ItemNav[]` los pone la app (hasta 4; el kit no trae lista fija), `mas?: { etiqueta, contenido }` abre `contenido` (normalmente el `SidebarContent` completo) en el cajón de `MobileNav`, `accion?: { href, etiqueta, icono }` es un botón redondo flotante (p. ej. «Nueva venta») y `etiqueta` es el nombre de la `<nav>` («Navegación principal»). Entradas de ≥ 44 px, activa por prefijo (o `exacto`) con `aria-current="page"`, entradas sin `href` como «próximamente» deshabilitadas, zona segura `env(safe-area-inset-bottom)` (la página necesita `viewport-fit=cover`). La barra va en `Shell barraInferior` y queda `sticky` al final de la columna **en el flujo**, con el hueco de la acción reservado: ni la barra ni la acción tapan el final del contenido. Mientras hay una barra, `--khipu-reserva-inferior` sube los toasts por encima de ella.
- `TopBar migaComoTitulo` (por defecto `true`): con `false` la miga es solo texto de ubicación (`<nav aria-label>` con la página `aria-current="page"`), no un `h1`, para páginas que pintan su propio título. Sin `menuMovil` no hay hamburguesa.
- `MobileNav disparador` y `etiquetaCajon`: otro elemento como disparador del cajón (el foco vuelve a él al cerrar) y nombre accesible del cajón (`aria-label` del diálogo, por defecto «Menú de navegación»). La hamburguesa por defecto no cambia.
- `itemActivo(item, pathname)` (`lib/navegacion`): la regla de ítem activo del sidebar y de la barra inferior (prefijo, o exacta con `exacto`).
- App de ejemplo: el layout de `/ejemplo` usa `rail="auto"` y `BarraInferior` (sin hamburguesa); la galería lo explica.

### Changed
- **Si usas la CLI (`khipu add`) vuelve a copiar `src/styles/theme.css`**: trae la variante `rail:` (`@custom-variant rail`) y las reglas de `--khipu-reserva-inferior`. Sin ellas `Shell rail="auto"` no se pliega y los toasts no suben sobre `BarraInferior`. (Con el paquete npm llegan solos en `styles.css`.) La receta `ACCION_FLOTANTE` (`lib/estilos`) es la del botón redondo de la barra; `check:alturas` ahora también rechaza `size-N` sobre una receta de control.
- `SidebarContent`: el chip y el pie van en un contenedor propio (para ocultarlos en el rail); sin `rail="auto"` se ven igual que antes. `Toast`: el visor sube `--khipu-reserva-inferior` (0 sin barra inferior). **Con `cacheComponents` (Next 16)** `BarraInferior` usa `usePathname`: va dentro de `<Suspense>`, igual que `SidebarNav`, `TopBar` y `MobileNav`.

## [0.7.0] - 2026-11-17

### Added
- `TablaDatos` y `TablaListado` ganan, todo opcional y sin cambiar el comportamiento de quien no los usa: `tarjetaMovil` (bajo `md` cada fila es una tarjeta en una `<ul role="list" aria-label>`; la tabla se ve desde `md`; con `onFila` la tarjeta es un `<button>`, o un `<div>` con `tarjetaMovilInteractiva` si lleva controles propios; la `seleccion` pone su casilla en la tarjeta), `anchoMinimo` (`min-width` de la tabla con scroll horizontal dentro de la tarjeta), `pie` (fila de totales `<tfoot>` sobre las columnas visibles y, en móvil, un resumen `role="group"` fuera de la lista, para que el lector de pantalla cuente solo las filas), `pieEtiqueta` (el rótulo «Total»: primera celda del pie y título del resumen móvil), `filaActiva` (`aria-current="true"` en la fila o la tarjeta, más la banda de acento) y `titulo` (nombre de la lista de tarjetas; `TablaListado` lo pasa solo).
- `TablaListado claveAlmacenamiento`: recuerda las columnas en `localStorage` (nuevo `lib/columnas-visibles`: `calcularOcultas`, `leerColumnasOcultas`, `guardarColumnasOcultas`, `interpretarColumnasOcultas`, `restablecerColumnasOcultas`; nunca lanza). Se guardan las columnas **ocultas**, no las visibles: una columna que se añada después con `ocultaInicial: true` la verá quien ya tenía algo guardado; cambia la clave si todos deben partir de cero. Lo recordado se lee con `useSyncExternalStore`, sin desajuste de hidratación (la primera pintura usa `ocultaInicial`).
- Acción «Restablecer» (`textos.restablecer`) en el selector de columnas: vuelve a `ocultaInicial` y borra lo recordado.
- **Aviso de tipo:** `TextosTablaListado` gana `fijo` y `restablecer`, obligatorios en el tipo: quien tipa un objeto completo de textos debe añadirlos (quien pasa `Partial`, no).

### Changed
- El selector de columnas de `TablaListado` lista ahora todas las columnas con título de texto y marca las `ocultable: false` como bloqueadas con «Fijo» (`textos.fijo`). Sigue apareciendo solo si hay al menos una columna ocultable: un listado sin ninguna no gana botón ni barra.
- `filaActiva` usa `aria-current="true"` (no `aria-selected`): en una `table` sin rol `grid` es la semántica correcta, y «seleccionada» queda para la casilla de `seleccion`.
- Sin selector de densidad de filas (decisión de producto).

## [0.6.0] - 2026-11-17

### Added
- Soporte de **Next.js 16**: el peer `next` pasa de `^15.5.0` a `^15.5.0 || ^16.0.0`. Los componentes del paquete no cambian y el `dist/` compilado es byte a byte el mismo que con Next 15 (solo usan `next/link` y `next/navigation`, sin APIs de petición asíncronas, `middleware`/`proxy`, `next/image` ni `next/font` en el código publicado), así que un consumidor en Next 15.5 no nota nada. Probado contra Next 15.5.25 (línea base) y 16.3.5 con React 19. **Con `cacheComponents` (Next 16),** `SidebarNav`, `TopBar` y `MobileNav` (`nav/*`) usan `usePathname` y hay que envolverlos (o a su padre) en `<Suspense>`; si no, `next build` falla en las rutas dinámicas. Sin `cacheComponents` no cambia nada.
- Guarda del contrato de peers: `scripts/tests/peers-next.test.mjs` valida con `semver.satisfies` que `peerDependencies.next` acepta 15.5.0 y 16.0.0 (y rechaza 14 y 17), y `npm run verify:next15` instala `next@15.5.28` sin guardarlo y corre `verify:paquete` y `npm test`; es un paso previo a cada tag (README §Mantenerlo).

### Removed
- `lucide-react` deja de ser peerDependency (y su `peerDependenciesMeta` opcional): ningún archivo de `src/components` ni `src/lib` lo importa. `IconoComponente` sigue aceptando cualquier componente de icono (Phosphor, Lucide u otro), así que quien ya pasa iconos de Lucide no cambia nada; solo deja de recibir un aviso de peer si no lo tiene instalado. Sigue como devDependency (lo usa la prueba de tipos de `IconoComponente`).

### Changed
- Cadena de herramientas de la app de ejemplo (no afecta al paquete publicado): `next` y `eslint-config-next` 16.3.5 (devDependencies); `next dev` y `next build` sin `--turbopack` (Turbopack es el valor por defecto en Next 16); `eslint.config.mjs` usa la flat config nativa de `eslint-config-next` 16 (`defineConfig`) en vez de `FlatCompat`, y se elimina `@eslint/eslintrc`; `tsconfig.json` adopta `jsx: react-jsx` e incluye `.next/dev/types`, como pide Next 16.
- Las reglas nuevas de `react-hooks` que trae `eslint-config-next` 16 (`refs`, `set-state-in-effect`, `immutability`, las del React Compiler) siguen en `error` en todo el repo salvo en 7 archivos, donde son `warn` (10 avisos): `apariencia`, `diseno`, `calendario`, `mobile-nav`, `theme-toggle`, `paleta` y `demo-avisos`. El comportamiento de esos efectos **no tiene pruebas** (`Calendario` se prueba con `renderToStaticMarkup`, que no ejecuta efectos; `mobile-nav`, `theme-toggle` y `paleta` con regex sobre el código fuente; `diseno` sin test), así que reescribirlos aquí cambiaría el componente sin red de seguridad. La migración empieza por escribir esas pruebas: #58.
- Requisito de Node para desarrollar el repo: 20.9+ (Next 16).

## [0.5.23] - 2026-11-15

### Added
- `GrupoNav colapsable` / `abiertoPorDefecto` / `id` (`nav/sidebar-nav`): un grupo del sidebar puede plegarse desde su título, que pasa a ser un botón con `aria-expanded` y `aria-controls` (teclado: Tab, Enter y Espacio). El grupo que contiene la ruta activa se abre solo, también al navegar; el resto arranca cerrado salvo `abiertoPorDefecto`. El estado se recuerda en `localStorage` (`CLAVE_GRUPOS_NAV`, o `claveAlmacenamiento`) dentro de un `try/catch`: sin almacenamiento, con acceso bloqueado o con JSON roto funciona igual, solo que no recuerda (`leerGruposAbiertos`, `guardarGruposAbiertos` en `lib/navegacion`). El despliegue anima la altura con `grid-template-rows` solo con `motion-safe:` (con «reducir movimiento» abre y cierra de golpe) y un grupo cerrado es `inert`: sus ítems salen del teclado y del lector de pantalla. `id` identifica al grupo en el estado recordado (por defecto, el título): ponlo si el título se traduce.
- `SidebarNav textos` y `SidebarContent textosNav` (`TextosSidebarNav`: `expandirGrupo`, `contraerGrupo`, con `{grupo}` por el título; por defecto «Expandir {grupo}» / «Contraer {grupo}»), el `title` del botón. Un grupo sin `colapsable` se ve y se comporta exactamente como antes.

### Changed
- **Pie fijo.** `SidebarContent` ya no se desplaza entero: solo la navegación hace scroll (`min-h-0 flex-1 overflow-y-auto`), y la marca, el selector, el pie y el usuario (`MenuUsuario`: perfil, tema, cerrar sesión) quedan `shrink-0` y siempre a la vista, aunque el menú tenga decenas de ítems. El pie lleva `border-t border-border/60`, como decía la guía. `Shell` ya no hace scroll del contenedor del sidebar (`overflow-hidden`) y `MobileNav` ya no envuelve el contenido en un contenedor que desplaza todo: el cajón es una columna con el mismo comportamiento (su hijo debe ser el `SidebarContent` directo).
- `scripts/tests/cargar-tsx.mjs` resuelve los imports `next/link` y `next/navigation` (el ESM de Node pide la extensión) para poder renderizar `SidebarNav`.

## [0.5.22] - 2026-11-15

### Added
- `formatearFecha(iso, locale)` y `formatearFechaHora(iso, locale)` (`lib/formato`) aceptan `"es"` (por defecto) o `"en"`: los meses salen en el idioma pedido («15 Set 2026» / «Sep 15, 2026»), así que una app en inglés ya no dice «Set». Sin pasar `locale` el resultado es el de antes (salvo el arreglo de «Fixed» más abajo). Exporta `LocaleFecha`, `LOCALES_FECHA` y `esLocaleFecha()`. Un idioma desconocido (`fr`, `null`) cae en castellano en ejecución. `EntradaFecha locale` y `Calendario locale` hacen lo mismo (en `EntradaFecha`, también el `placeholder` y el `etiquetaLimpiar` por defecto: «Pick a date», «Clear date»; si se pasan, mandan) con la fecha del disparador, los nombres de mes y de día, «Hoy» y «Mes anterior/siguiente» (`nombreMes(anio, mes, locale)`, `DIAS_SEMANA_EN`).

### Fixed
- `patrones/pill-estado` y `nav/sidebar` importaban a su vecino con una ruta relativa (`./metricas`, `./sidebar-nav`), que el registro de la CLI ignoraba: `khipu add` dejaba un import roto. Ahora usan `@/…` y `build-registry` rechaza cualquier import relativo.
- `formatearFecha` con un mes fuera de 1–12 («2026-13-10») devolvía «10 undefined 2026»; ahora devuelve el texto tal cual, como con cualquier otra cosa que no sea una fecha.

## [0.5.21] - 2026-11-15

### Added
- `GraficoBarras enteros` y `GraficoLineas enteros`: las marcas del eje Y son enteros (paso ≥ 1) para gráficos de conteos, que con un máximo de 1 mostraban 0,25 y 0,5. Por defecto sigue la escala de siempre. La escala sale a `lib/escala-grafico` (`escalaEje`).

## [0.5.20] - 2026-11-15

### Added
- `Buscador etiquetaLimpiar`: el nombre accesible del botón de limpiar, que estaba fijo en «Limpiar búsqueda» (por defecto, el mismo). `TablaListado` se lo pasa desde `textos.limpiar` (`TextosTablaListado`), así que traducir la barra del listado también traduce ese botón. **Aviso de tipo:** `TextosTablaListado` gana `limpiar`, obligatorio en el tipo: quien tipa un objeto completo de textos debe añadirlo (quien pasa `Partial`, no).

## [0.5.19] - 2026-11-12

### Added
- `AvisoResponsivo` (`patrones/aviso-responsivo`): un aviso que es una hoja inferior bajo `sm` (640 px) —a todo el ancho, con las esquinas superiores redondeadas y `env(safe-area-inset-bottom)`— y un diálogo centrado desde `sm`. Es una sola primitiva `Dialog` con clases responsivas (sin hook de `matchMedia`, sin `Drawer` ni `Sheet`): el HTML del servidor y el del cliente son iguales, así que no hay desajuste de hidratación ni doble montaje. Props: `open`, `onOpenChange`, `descartable` (por defecto `true`), `initialFocus` y el resto del popup (`finalFocus`, `data-testid`…). Con `descartable={false}` no se cierra con Escape, clic afuera ni arrastre, y como no lleva botón de cerrar, solo cierra el consumidor cambiando `open`; con `descartable`, Escape lo informa por `onOpenChange(false)`. El clic afuera nunca cierra. Con «reducir movimiento» la hoja no se desliza: solo aparece y desaparece con opacidad (`motion-safe:`).
- `CabeceraAviso` (`icon`, `titulo`, `descripcion`, `tono`): cabecera centrada con el icono en un círculo de `size-12` del tono (los de `CabeceraDialogo`), `DialogTitle` y `DialogDescription`, que son el nombre y la descripción accesibles del aviso. `PieAviso`: los hijos van en orden «secundario, primario»; bajo `sm` se apilan al revés a todo el ancho (el primario arriba) y desde `sm` van en fila a la derecha.
- `FranjaCuentaRegresiva` (`patrones/franja-cuenta-regresiva`; `segundos`, `etiqueta`, `tono` `peligro` | `aviso`): la etiqueta a la izquierda y, a la derecha, un reloj decorativo y el tiempo en `mm:ss` con `font-mono tabular-nums`. No es una región viva (sin `role`, `aria-live` ni `aria-atomic`): el lector de pantalla no repite el tiempo en cada tic.
- `formatearMmSs(segundos)` (`lib/formato`): `65 → "01:05"`, los minutos no se limitan a 2 dígitos (`6000 → "100:00"`), un valor negativo o no finito da `"00:00"` y los decimales se truncan.
- Ningún texto va fijo: el título, la descripción, la etiqueta de la franja y los botones del pie entran por props o `children`. La galería (`/ejemplo`, «Navegación y estructura») trae un aviso con la franja contando y otro no descartable.
- `DialogPortal` y `DialogOverlay` (`ui/dialog`) se exportan, y `CIRCULO` (`patrones/cabecera-dialogo`), para armar contenedores propios sobre el mismo velo y los mismos tonos.

## [0.5.18] - 2026-11-12

### Added
- `PanelLateral etiquetaCerrar`: el nombre accesible del botón de cerrar, que estaba fijo en «Cerrar» (por defecto, el mismo). `PanelApariencia` se lo pasa desde `textos.cerrar` (`TextosPanelApariencia`), así que `MenuUsuario textos` también lo traduce.

## [0.5.17] - 2026-11-12

### Added
- Textos traducibles del menú de usuario: `MenuUsuario textos` (`TextosMenuUsuario`: `menu`, el `aria-label` del disparador, `cuenta`, `tema` y `apariencia`), `PanelApariencia textos` (`TextosPanelApariencia`: título, descripción, rótulos y ayudas de cada sección, la frase de muestra de la tipografía y el `aria-label` del selector de diseño) y `ThemeToggle textos` (`TextosThemeToggle`: `temaInterfaz`, `claro`, `oscuro` y `sistema`). Cada nivel pasa los suyos al de abajo, así que `MenuUsuario textos` los admite todos en un solo objeto, como `TablaListado`. `SelectorDiseno`, `SelectorPaleta`, `SelectorTonoOscuro` y `SelectorTipografia` reciben `etiqueta` (su `aria-label`, con el valor de siempre por defecto) y `PanelApariencia` se la pasa desde `textos` (`paletaColor`, `tonoModoOscuro`, `tipografiaFuente`, `disenoInterfaz`). Sin pasar nada, todo queda en castellano exactamente como antes. Exporta `TEXTOS_MENU_USUARIO_ES`, `TEXTOS_PANEL_APARIENCIA_ES` y `TEXTOS_THEME_TOGGLE_ES`.

## [0.5.16] - 2026-11-11

### Added
- `AccionFila.ayuda` (`MenuAcciones`): el porqué de una acción deshabilitada, como texto visible bajo el ítem y enlazado con `aria-describedby`. El `title` no basta: el ítem deshabilitado no recibe puntero (`pointer-events-none`) y en el móvil no hay hover; con teclado sí recibe foco (`focusableWhenDisabled` de base-ui), donde `aria-describedby` anuncia la ayuda. El `<p>` va `aria-hidden` para no romper `role="menu"` (axe `aria-required-children`) y la descripción se anuncia igual. Exporta `AyudaAccion`. La galería usa `ayuda` en «Editar».

## [0.5.15] - 2026-11-11

### Added
- `PillEstado` `icon`: a Phosphor icon instead of the dot (`size-3.5`, `PESO_ICONO`, the tone's text color). It is decorative (`aria-hidden`); the text still says the state. Without `icon` the pill renders exactly as before. Gallery shows three pills with icons.

## [0.5.14] - 2026-11-11

### Added
- `OBJETIVO_TACTIL` (`lib/estilos`) and the token `--spacing-objetivo-tactil` (44 px): with a coarse pointer (a finger), an invisible centered `::after` makes the tappable area at least 44×44 px (WCAG 2.5.5) without changing the visible size. It does nothing with a mouse. Use it first in `cn` on a standalone icon button (it brings `relative`, which a later `absolute` overrides).

### Changed
- Standalone icon buttons get `OBJETIVO_TACTIL` by default: the close button of `DialogContent`, `SheetContent` and `PanelLateral`, `MenuAcciones`, the `MobileNav` menu button, the close button of `Toast`, `Banner` and `PopoverHeader` (18 px, under the 24 px of WCAG 2.5.8 until now), and the month buttons of `Calendario`. The `Banner` close button gets 2 px more of margin so its larger area does not cover the `accion` next to it. Grouped or clipped controls (page numbers, segmented controls, `Toolbar`, `StepperNumerico`, buttons inside a field, the `Button` base) do not, because the larger area would cover their neighbour.

## [0.5.13] - 2026-11-11

### Added
- `PieTabla` `textos` (`TextosPieTabla`): «Mostrando», «de», «Anterior», «Siguiente» and the rows selector's «Filas» / «Filas por página» can be translated. The sentence keeps its order («{mostrando} x–y {de} N {unidad}»).
- `SelectorPorPagina` `etiqueta` (the group's accessible name, «Filas por página») and `textoFilas` (the visible «Filas»).
- `TablaDatos` `textos` (`TextosTablaDatos`): the footer texts plus the selection ones: the bar's name, «Quitar selección», «Seleccionar todo en esta página», `seleccionarFila(id)` and `seleccionados(n)` (the label next to the counter, singular or plural). They are passed on to `PieTabla`.
- `TablaListado` `textos` also takes the `TextosTablaDatos` keys and passes them to `TablaDatos`, so a list is translated with a single object. `TextosTablaListado` itself does not change.
- `StepperNumerico` `etiquetaDisminuir` / `etiquetaAumentar`: the accessible names of − and + («Disminuir», «Aumentar» by default).

## [0.5.12] - 2026-11-11

### Added
- `Campo` `textoOpcional`: the «(opcional)» shown next to the label with `opcional` can be translated (default «(opcional)»).
- `DialogContent` `etiquetaCerrar`: the screen-reader name of the close button («Cerrar» by default) can be translated. `DialogoConfirmacion` takes `etiquetaCerrar` too and passes it on, so the whole dialog can be translated like `textoConfirmar`/`textoCancelar`.
- `SheetContent` `etiquetaCerrar`: the same for the side sheet's close button.

## [0.5.11] - 2026-11-09

### Added
- `TablaListado<T>` (`datos/tabla-listado`): a full client-side list on top of `TablaDatos` with a search box over the visible columns (ignores case and accents: «jose» finds «José»), a visible-columns menu and an export menu (CSV and print) that use the columns and the order shown on screen. Searching goes back to page 1, and so does a change of the caller's own `reinicioPagina` (its filters). Columns add `texto` (the plain value used to search and export; without it the raw `valor`/`fila[id]` is used, not what `render` draws), `tituloTexto` (the name to export and list a column whose `titulo` is not text), `exportable`, `ocultable` and `ocultaInicial`; `filtros` goes under the search box and `acciones` on its right. Its labels come in Spanish and are translated with `textos`; `onImpresionBloqueada` runs when the browser blocks the print window.
- `MenuCheckboxItem` (`ui/menu`): an option that is checked and unchecked without closing the menu (`role="menuitemcheckbox"` with `aria-checked`), used by the visible-columns menu.
- `lib/exportar`: `descargarCsv(nombre, columnas, filas)` (UTF-8 with BOM so Excel reads accents; a cell that starts with `= + - @` gets a `'` so a spreadsheet does not run it as a formula, while negative numbers such as `-3`, `-1,234.56` or `-1 234` are left alone) and `imprimirTabla(titulo, columnas, filas)`, which returns `false` when the browser blocks its window.

## [0.5.10] - 2026-11-09

### Added
- `TablaDatos` `onOrdenCambio(orden)`: tells the caller each column order the user picks (it is not called with `ordenInicial`), so an export or a print can list the rows in the order shown. The sort itself is `lib/ordenar` (`ordenarFilas(filas, columnas, orden)` and `OrdenTabla`, also re-exported from `tabla-datos`), so the caller sorts exactly like the table.
- `TablaDatos` `reinicioPagina`: when this value changes (the search text, a filter), the table goes back to page 1 instead of staying on a page of the new result. It is compared with `Object.is`, so pass a primitive or a memoized value.
- `Contrasena` `onBlur`: runs when the field loses focus (e.g. to mark it touched in a form library), without wrapping the component in a `div` with `onBlur`.
- `DialogoConfirmacion` `textoCancelar` and `textoPendiente`: the cancel button and the pending label («Cancelar», «Procesando…» by default) can be translated, like `textoConfirmar`.

### Fixed
- `Contrasena`: clicking or tapping the eye took focus away from the field, so a form that validates on blur showed its error («too short») while the user was still typing. A click or tap on the eye now keeps the focus in the field; tabbing to the button still leaves the field, as it should.

## [0.5.9] - 2026-11-02

### Added
- `GraficoBarras` can go inside another card and name itself from it: `plano` (no card or padding of its own), `etiquetadoPor` (the id of the heading that names it), `etiqueta` (an accessible name when there is no title, translated by the caller) and `descripcion` (a summary for screen readers, in `<desc>`).
- `GraficoBarras` `rotuloVisible(i)` (which categories get an axis label; with the 31 days of a month they do not fit on a phone), `tituloDeCategoria(i)` (the text of each category in its `<title>` and in the tooltip) and `propiedadesDeCategoria(i)` (extra `data-*` attributes on each category's group).

### Fixed
- `GraficoBarras` drew a small bump above the baseline for a value of 0 (the rounded cap of an empty bar), and a bar lower than its corner radius stuck out above its value. A 0 now draws no mark, and the radius never exceeds the bar's height.

## [0.5.8] - 2026-11-02

### Added
- `CabeceraPagina` and `EnlaceVolver` (`patrones/cabecera-pagina`): the header of a page that has no title in the top bar (backoffice, record detail): an optional «back» link (the secondary action with the caret, the same everywhere), an `h1`, a description and actions on the right.
- `CONTENEDOR_PAGINA`: the page container (`max-w-[1520px]`, `gap-3` between blocks, §4), so no detail page is narrower or looser than another.
- `PanelQuitable` (`patrones/panel-quitable`): an optional block of a form that the user added with a «+» button and removes with the ✕ (credit, withholding, references…). Its content has no border of its own.
- `Aviso` `tono="peligro"` (what a destructive action will do, with the error tint of `Alerta`) and `tono="neutro"` (an effect that does not alarm, on `secondary`).

## [0.5.7] - 2026-11-02

### Added
- `SelectCampo` (`formularios/select-campo`): the form combo. It is the `Select` (rounded list with the check) with the look of `CAMPO` at the field's full width, and it speaks in strings like a `<select>` (`""` shows the `placeholder` unless an option has `value: ""`). Options with the same `grupo` go under that heading, like an `<optgroup>`. `id` goes on the trigger, so a `<label htmlFor>` names it; `nombre`/`required` feed base-ui's hidden input; `invalido`/`describidoPor`, `mono` and `etiqueta` (an accessible name with no label). It replaces the native `<select>` + `SELECT_NATIVO`, which the operating system draws its own way.
- `Combobox` `invalido`, `describidoPor` and `etiquetaAbrir` (the open button's name, until now fixed in Spanish).

### Deprecated
- `SELECT_NATIVO`: use `SelectCampo`. Kept so imports do not break.

## [0.5.6] - 2026-11-01

### Added
- Form controls take their texts and error state as props, like the native ones they replace: `Contrasena` `etiquetaMostrar`/`etiquetaOcultar`, `etiquetasFuerza`, `describidoPor`; `ZonaArchivos` `etiquetaQuitar`; `Casilla` `invalido`, `describidoPor`, `name`, `required`; `EntradaFecha` `invalido` (`aria-invalid`, the field's red border) and `describidoPor`. Defaults stay in Spanish.

## [0.5.5] - 2026-11-01

### Added
- `EntradaFecha` `limpiable` (a ✕ that calls `onCambio("")`, what an optional filter needs), `nombre` (a hidden input with the ISO value for a native form) and `enBarra` (the filter-bar pill, `CONTROL_FILTRO`, next to the bar's `Select`s). Closes #31's first part.

### Fixed
- `Select` popups are at least as wide as their longest option (and the trigger, and 9rem) and at most the screen minus 1.5rem: they were fixed to the trigger's width, so long options were cut («Liquidación de c…») and the check covered the text.
- `TopBar` on a phone shows only the page in the breadcrumb: section and page did not fit next to the main action and the page ended as «C…».

## [0.5.4] - 2026-11-01

### Fixed
- Underlined `Tabs` (`estilo="linea"`) scroll horizontally when they do not fit, with no visible scrollbar: on a phone five tabs were wider than the screen and pushed the whole page sideways. The base line is an inset shadow and the indicator sits at `bottom-0`, so the scroll container does not clip it.
- `PanelLateral` on a phone takes the screen width minus its margins (it was 75 %, ~280 px, and the «Apariencia» panel did not fit); from `sm` it keeps its `ancho`. The dark-tone and typography swatches are a grid of equal shrinking columns: in flex, Safari did not shrink them and the rows went past the panel's edge.

### Removed
- The «papel» design: its token blocks, its entry in `DISENOS` and every `diseno !== "papel"` exclusion. With a single design the «Diseño» section of the panel is not shown. Palette, dark-tone and font blocks use `html:root` (the same specificity the `:not([data-diseno="papel"])` gave them).

## [0.5.3] - 2026-11-01

### Changed
- Denser UI (the portal looked oversized): the single control height `h-control` is 32 px (was 34), metric values are 22 px (`text-metrica`, was 26), field labels (`ETIQUETA_CAMPO`, `ui/Label`) are `text-etiqueta` (was `text-control`), and the floating sidebar is 248 px (was 216: it cut the company name and the e-mail). The phone drawer is 248 px too, at most 85 % of the screen.

### Added
- `text-metrica-texto` (18 px) and `Metrica texto`: a metric whose value is a word (a state, an environment, a code) instead of a number; at metric size a long word dominated the card. `cn` knows the new size.
- `FilaVacia` (`patrones/pie-tabla`): the empty/loading row of a table, spanning every column without the cells' grey band, which made a 14-line message look like a loose grey block inside the card. `TablaVacia`'s `icon` is optional.

## [0.5.2] - 2026-11-01

### Fixed
- Text fields no longer zoom the page on iPhone: iOS Safari enlarges the page when a field under 16 px takes focus and leaves it enlarged. `CAMPO`, `SELECT_NATIVO` and `ui/input` use the new `text-campo` (16 px) below `md` and `text-control` (13 px) from `md`; the 34 px control height is unchanged. The `Buscador` and `StepperNumerico` fields and the command palette input do the same, and `cn` knows `text-campo`.
- The phone drawer (`MobileNav`) scrolls: `SidebarContent` is `h-full overflow-hidden`, so on a short screen the user block at the bottom (theme, appearance, sign out) was out of reach.
- `PanelLateral` has an accessible name: its title is the dialog's `SheetTitle` (and its description the `SheetDescription`) instead of a loose heading.

### Added
- Accessible names as props, with the same Spanish defaults: `SidebarNav` `etiqueta` (and `SidebarContent` `etiquetaMenu`) names its `nav`, `TopBar` `etiquetaUbicacion` the breadcrumb, `MobileNav` `etiqueta` the button. An app in another language no longer has these landmarks in Spanish.
- `ItemNav.exacto`: the item is active only when the route is exactly its `href` (a «Home» at `/admin` was active on every page below it, because items match by prefix).
- `FilaMetricas` `columnas={5}`.

## [0.5.1] - 2026-11-01

### Fixed
- Chart contrast (WCAG 1.4.11): every bar and legend swatch gets a 1 px border in the new `--chart-trazo-*` tokens, ≥ 3:1 against the card in all 5 palettes and 3 dark tones. Multi-series lines use the same stroke colors. `verificar-contraste` now checks these pairs (620 pairs, 20 combinations).
- `components/ui/*` primitives (`Badge`, `Avatar`, `Button` xs, `Drawer`, `Input`, `Label`, `Table` caption) use the named type scale (`text-etiqueta`, `text-control`, `text-cuerpo`, `text-titulo`) instead of Tailwind sizes; `verificar-tipografia` no longer exempts `ui/`.

## [0.5.0] - 2026-11-01

### Changed
- Diseño base «khipu» pastel y compacto: lienzo gris claro `#eceef1`, tarjetas blancas sin borde ni sombra en reposo, el color de la paleta en superficies (ítem activo, métrica destacada, gráficos) y no en botones. Oscuro por defecto «Medianoche» (`#0a0f1c`, tarjeta `#111a2c`) con los acentos como superficie teñida + texto pastel.
- Tipografía Inter (interfaz, con `cv11`, `ss01`, `ss03`) + JetBrains Mono (solo correlativos, ids, llaves y código). Escala: `text-etiqueta` 11.5, `text-control` 13, `text-cuerpo` 13, `text-metrica` 26; nuevas `text-titulo` 14.5 y `text-titulo-pagina` 21.
- Iconos de Phosphor (`@phosphor-icons/react`) en todos los componentes, peso duotono y relleno (`fill`) en el estado activo o destacado, siempre sin fondo ni contenedor: el color dice el significado.
- Altura única de control: 34 px (`h-control`, `--spacing-control: 2.125rem`) en lugar de `h-9`.
- Botones, chips, pills de estado, segmentados, ítems de menú y paginación en píldora (`rounded-full`). Radios 12 px en campos (`rounded-lg`) y 18 px en tarjetas, popovers y diálogos (`rounded-xl`), con `--radius: 0.75rem`.
- Filas de tabla como bandas redondeadas de 12 px sobre `soft`, separadas por 3 px; cabeceras de tabla y de grupo con `ROTULO` (11.5 px, 600, mayúsculas).
- Sidebar flotante de 216 px: tarjeta con radio 18 y margen 12, ítem activo en píldora con el acento y su icono relleno.
- Acción principal casi negra (`#16181d`) en claro y casi blanca (`#f4f5f7`) en oscuro (`--primary`); el anillo de foco es `--acento-texto` (≥ 8:1 sobre tarjeta).
- `FilaMetricas` pasa de una tarjeta dividida a una grilla de tarjetas separadas con gap 12 (mismo export, mismas props).
- `lucide-react` deja de usarse en los componentes y pasa a peer **opcional**; las props de icono aceptan Phosphor y Lucide.
- Iconos funcionales (caret, check, cerrar, ±, flechas, ⋯, lupa, copiar, refrescar, spinner) en **bold**; el duotono queda para los semánticos (`PESO_ICONO_FUNCIONAL`).
- `EntradaFecha` usa un calendario propio en un popover (`Calendario`) en lugar del selector nativo del navegador: mismo valor ISO y mismas props (`conVistaPrevia` queda sin efecto). Teclado: flechas, RePág/AvPág (Shift: año), Inicio/Fin, Enter.
- Select: lista de radio 16 con hover suave, check en círculo de acento y caret que gira. Campos: foco con el anillo del acento (`FOCO_CAMPO`), error con anillo rojo tenue. Checks de 18 px (radio 6), switch más fino, opciones en tarjeta teñidas con el acento. Stepper en píldora, slider más fino.
- Diálogos de radio 22 sin líneas entre cabecera y pie, con el icono en un círculo del tono (`CabeceraDialogo` `tono`) y velo más suave (2 px de desenfoque). Panel lateral flotante (12 px de margen, radio 20). Avisos sin borde. Tabs con contador en píldora; acordeón sobre superficie suave.
- Gráficos: barras de radio 9, leyenda en píldoras junto al título, el viewBox sigue el ancho real (las etiquetas quedan en 10 px a cualquier tamaño).
- `TablaDatos`: la barra de selección pasa a ser una barra flotante en píldora que invierte el tema, con el contador en un círculo de acento, acciones en píldora (recetas `ACCION_MASIVA` y `ACCION_MASIVA_PELIGRO`) y «Quitar selección» redondo. Antes eran enlaces de texto sobre una franja tenue.
- `MenuUsuario` es compacto: cuenta, tema solo con iconos, «Apariencia…» y cerrar sesión. Las preferencias (paleta, tono oscuro, tipografía, diseño) van en `PanelApariencia`, un panel a la derecha con vista previa en vivo.
- Ninguna prop ni export se quitó ni cambió de nombre.

### Added
- **Apariencia elegible por el usuario**: `AparienciaProvider`, `useApariencia`, `PanelApariencia`, `SelectorApariencia`, `SelectorPaleta`, `SelectorTonoOscuro` y `SelectorTipografia` (`nav/selector-apariencia`), `PALETAS`, `TONOS_OSCURO` y `FUENTES` (`apariencia-opciones`). Cinco paletas (Lima por defecto, Índigo, Océano, Coral, Violeta) en `html[data-paleta]`, tres tonos oscuros (Medianoche por defecto, Grafito, Tintado) en `.dark[data-oscuro]` y cinco tipografías (Inter por defecto, Plus Jakarta Sans, Manrope, DM Sans, Figtree) en `html[data-fuente]`, guardados en `localStorage` (`khipu-paleta`, `khipu-oscuro`, `khipu-fuente`). No aplican con el diseño «papel».
- `ScriptDiseno` acepta `paletas`, `tonosOscuro`, `fuentes` e `inicial` y aplica `data-paleta`, `data-oscuro` y `data-fuente` antes del primer pintado. `Providers` acepta `apariencia` (`inicial`, `onCambio`…), que pasa a `AparienciaProvider`.
- `Metrica` y `Kpi`: `icono`, `tono` (`ok | aviso | error | neutro | acento`), `visual` (`barra` o `puntos`), `destacada` y `acciones`. Piezas sueltas: `TarjetaMetrica`, `VisualDeMetrica`, `ChipVariacion`.
- `GraficoBarras` `destacado`: índice de la barra que va en el acento de la paleta (con una serie). `GraficoAnillos`: anillos concéntricos con la paleta y su leyenda.
- `Calendario` (`formularios/calendario`) y `lib/calendario` (fechas ISO sin desfase de zona horaria).
- `IconoComponente`, `PESO_ICONO`, `PESO_ICONO_ACTIVO` y `PESO_ICONO_FUNCIONAL` (`lib/iconos`); recetas `ROTULO`, `TARJETA_ELEVABLE`, `FOCO_CAMPO`, `FOCO_CAMPO_VISIBLE` y `ERROR_CAMPO` (`lib/estilos`). `TonoOscuro` acepta `lienzo` (muestra de dos tonos).
- Tokens `--acento`, `--acento-texto`, `--acento-2`, `--acento-2-texto`, `--acento-3`, `--acento-suave`, `--acento-2-suave`, `--acento-3-suave`, `--acento-superficie`, `--acento-superficie-texto`, `--acento-borde`, `--texto-terciario`, `--info` / `--info-foreground`, `--chart-base`, `--chart-destacado`, `--borde-tarjeta`, `--brillo-tarjeta`, `--sombra-elevada`; utilidades `text-titulo`, `text-titulo-pagina` y `h-control`.
- Subrutas del paquete `khipu-design-system/apariencia` y `khipu-design-system/apariencia-opciones`.
- `npm run check:contraste` mide las 20 combinaciones (5 paletas × claro + 3 tonos oscuros).

### Upgrading from 0.4.x
1. Vuelve a pegar `src/styles/tokens.css` y `src/styles/theme.css` (o sube el tag del paquete a `#v0.5.0`, cuyo `styles.css` ya los trae): hay tokens nuevos obligatorios (`--acento*`, `--texto-terciario`, `--info*`, `--chart-base`, `--chart-destacado`, `--borde-tarjeta`, `--brillo-tarjeta`, `--sombra-elevada`, `--spacing-control`, `--text-titulo*`) y los bloques de paleta y de tono oscuro.
2. Instala `@phosphor-icons/react`. `lucide-react` es opcional: si ya pasas iconos de Lucide a `icon`/`icono`, siguen funcionando (ignoran `weight`).
3. Cambia `next/font` a `Inter` + `JetBrains_Mono` en `--font-sans` / `--font-mono`, como en `src/app/layout.tsx`. Para ofrecer las otras tipografías, cárgalas en `--fuente-jakarta`, `--fuente-manrope`, `--fuente-dmsans` y `--fuente-figtree` con `preload: false`.
4. Los controles miden 34 px: cualquier `h-9` escrito a mano junto a un control del kit pasa a `h-control` (y `size-9` a `size-control`).
5. Para guardar la paleta, el tono oscuro y la tipografía por usuario, pasa `inicial` (leído del perfil en el servidor) y `onCambio` a `Providers` (`apariencia`) y el mismo `inicial` a `ScriptDiseno`.

## [0.4.0] - 2026-10-31

### Changed
- Diseño base «khipu» al estilo Linear/Vercel: neutros zinc, acento índigo `#5b5bd6` / `#8585f2`, sombras en capas (en oscuro con brillo interior), tarjetas de 12 px, sidebar del color del fondo.
- Tipografía Geist + Geist Mono. Escala con nombre: `text-etiqueta` 12, `text-control` 13, `text-cuerpo` 14, `text-metrica` 24. Sin etiquetas en mayúsculas; mono solo para datos.
- Pills sin borde; bloque de código sobre el token `codigo`; anillo de foco único (`FOCO`).
- Transiciones con una curva (`ease-salida`) y tres duraciones (`--duracion-rapida/media/lenta`); con «reducir movimiento» los diálogos, popups, sheets y drawers dejan de desplazarse y escalar.
- `cn` se importa siempre desde `@/lib/utils`, que lo configura con la escala tipográfica: el paquete `cn` solo trataba `text-etiqueta` y compañía como colores y borraba el tamaño o el color al combinarlos.
- `BotonCopiar`, `PieTabla`, `CABECERA_TABLA` y `SELECT_NATIVO` (de 0.3.1) pasan a la escala con nombre y a las sombras nuevas; `BotonCopiar` anima el cambio a check también con `etiqueta`.
- Ninguna prop ni export se quitó ni cambió de nombre. Sí cambian los valores de todos los tokens.

### Added
- **Diseños seleccionables**: `DisenoProvider`, `useDiseno`, `ScriptDiseno` (sin parpadeo al cargar) y `SelectorDiseno`, con el diseño alternativo «papel» (estilo Notion, cálido y azul). `MenuUsuario` muestra el selector debajo del tema (`mostrarDiseno`, por defecto `true`).
- `Button` `variant="suave"` (relleno de acento) y el patrón `TarjetaDestacada`.
- Motion (`motion` ^14) con `ProveedorMovimiento`, `MovimientoLocal` y `lib/movimiento.ts`. Sidebar, `TablaDatos`, gráficos, `Sparkline`, `ProgresoCircular`, `ConfirmacionEnLinea` y `BotonCopiar` animados; `Tabs` con indicador que se desliza.
- `NumeroAnimado`, `TrazoAnimado`, recetas `FOCO` y `SEGMENTO_BASE`, tokens `destructive-suave` / `destructive-texto` (el rojo sobre rojo tenue no llegaba a 4.5), `codigo` / `codigo-foreground`, `--sombra-*` y `--duracion-*`.
- `npm run check:tipografia` y `npm run check:contraste` (en `npm run lint`), `npm test`.

### Upgrading from 0.3.x
**Como paquete:** sube el tag (`#v0.4.0`). `motion` llega como dependencia; `styles.css` ya trae los tokens nuevos. Carga Geist y Geist Mono en `--font-sans` / `--font-mono` y, si no usas `Providers` tal cual, agrega `ProveedorMovimiento` y `DisenoProvider`, y `ScriptDiseno` en el `<head>` (ver `src/app/layout.tsx`).

**Copiando archivos:**
1. Vuelve a pegar `src/styles/tokens.css` y `src/styles/theme.css`: hay tokens nuevos obligatorios (`--destructive-suave`, `--destructive-texto`, `--codigo*`, `--sombra-*`, `--duracion-*`, la escala `--text-*` y `--ease-salida` en `@theme`, los diseños `html[data-diseno]` y la regla de «reducir movimiento»).
2. Instala `motion`. Si no usas `Providers` tal cual, agrega `ProveedorMovimiento` y `DisenoProvider`, y `ScriptDiseno` en el `<head>` (ver `src/app/layout.tsx`).
3. Carga Geist y Geist Mono en lugar de Inter y JetBrains Mono (`src/app/layout.tsx`).
4. Copia también `src/lib/utils.ts` y cambia cualquier `import { cn } from "cn"` por `@/lib/utils`.

## [0.3.1] - 2026-10-20

### Added
- `BotonCopiar` (`patrones/boton-copiar`) accepts `etiqueta`: with it the button shows the text «Copiar» / «Copiado» next to the icon, and the check turns `text-success-foreground`, for action bars. Without it the button is the icon alone, as before (table cells). Brought up from the khipu portal, which had grown it in its own copy.
- `PieTabla` (`patrones/pie-tabla`) accepts `hrefPagina(p)`: with it, Anterior / Siguiente and the page numbers are `next/link` links, so the page lives in the URL and ⌘/Ctrl/Shift/middle-click opens it in another tab; a plain click still calls `onPagina`. A link with no page to go to gets `aria-disabled` and leaves the tab order. Without `hrefPagina` they stay buttons with the same markup and classes as before. Also from the khipu portal.
- `lib/navegacion` with `esClickSimple(e)`: true for a left click with no modifier, the check `PieTabla` uses to tell a client-side navigation from «open in a new tab».
- `SELECT_NATIVO` in `lib/estilos`: a native `<select>` with the look of `ui/Input` (`h-9`), for forms that do not use `ui/select`.

### Changed
- `CABECERA_TABLA` moved to `lib/estilos` with the rest of the recipes. `patrones/pie-tabla` re-exports it (as it already did with `CONTROL_FILTRO`), so existing imports keep working; `TablaVacia` and `CONTENEDOR_TABLA` stay in `patrones/pie-tabla`.

## [0.3.0] - 2026-10-20

### Added
- **Installable package.** `npm install github:bacsystem/khipu-design-system#v0.3.0` builds the design system (`prepare`) into ESM + `.d.ts`, with one subpath per component (`khipu-design-system/ui/button`, `/feedback/alerta`, `/formularios/*`, `/navegacion/*`, `/datos/*`, `/patrones/*`, `/lib/*`, `/utils`, `/providers`) and the CSS in `khipu-design-system/styles.css` (also `tokens.css` and `theme.css`). Every `"use client"` directive is kept, so Server Components can render the components that do not need one. The router-bound shell components are a separate `nav/*` export. No `transpilePackages` needed. See README §Instalarlo como paquete and `docs/adopcion-en-el-portal.md`.
- `npm run build:paquete` and `npm run verify:paquete` (fails if a component has no public subpath, a subpath does not resolve to its `.js` and `.d.ts`, a module does not load or the CSS points at a missing file).

### Changed
- Tokens and the Tailwind theme moved from `src/app/globals.css` to `src/styles/tokens.css` and `src/styles/theme.css`, which `globals.css` imports. The compiled CSS of the demo is the same.
- `react`, `react-dom`, `next`, `next-themes`, `@base-ui/react` and `lucide-react` are now peerDependencies (and devDependencies for the demo), so a consumer never gets a second copy of a React context. The CLI reads their versions from `peerDependencies`; `cli add` works as before.

## [0.2.0] - 2026-10-08

### Changed
- **One control height: `h-9` (36 px).** Every interactive control now has the same height: buttons, inputs, selects, the search box, filters, segmented controls, steppers, table-row actions, pagination, dialog footers and the row "⋯" menu. Before, the scale had four heights (28 px for table rows and pagination, 32 px for page chrome and filters, 36 px for dialog footers, 40 px for forms), so a button and an input next to each other on the same page did not match. Segmented boxes (`SEGMENTADO`, `Toolbar`, `GrupoBotones`, `SelectorPorPagina`, `ThemeToggle`) are `h-9` outside with `h-7` items inside.
- `npm run lint` (`scripts/verificar-alturas.mjs`) now also fails if any control recipe in `lib/estilos.ts` stops being `h-9`.

### Added
- `Tabs` accepts its panels already built in `paneles` (one per id), as an alternative to the `children` render function. A Next.js Server Component cannot pass a function to a client component, so a detail page rendered on the server could not use `Tabs` at all. Only the active panel is mounted in both cases.

### Deprecated
- `CAMPO_FILTRO` (now equal to `CAMPO`) and `BOTON_PRIMARIO_PIE` / `BOTON_SECUNDARIO_PIE` / `BOTON_DESTRUCTIVO_PIE` (now equal to `BOTON_*`). They stay exported so existing imports keep working. `variante="filtro"`/`"campo"` and `size="sm"`/`"lg"` on `Button`, `SelectTrigger`, `StepperNumerico`, `EntradaFecha` and `EntradaMonto` are accepted but no longer change the height.

## [0.1.9] - 2026-10-08

### Fixed
- `StepperNumerico` accepts `paso="any"` for quantities with decimals (kilos, hours, meters). `paso` is also the `step` of the hidden `<input type="number">` that base-ui uses for native form validation: with the default `paso={1}` and a `min`, any non-integer value fell into `stepMismatch` and the browser silently aborted the submit, so the button looked dead. With `"any"` the step validation is off and the arrows still add 1 (base-ui treats `step="any"` as 1). Found and fixed first in the khipu portal's invoice dialog; the gallery now shows a decimal example.

## [0.1.8] - 2026-10-08

### Changed
- `Dialog` no longer closes on an outside click (`disablePointerDismissal` defaults to `true`). A stray click lost what was typed in a form or a one-time value such as an API key. It still closes with the X, Escape or its own buttons, and `disablePointerDismissal={false}` restores the old behavior where it is wanted. `DialogoConfirmacion` and `Paleta` inherit it; side panels (`Sheet`, `PanelLateral`, `Drawer`) are unchanged.

## [0.1.7] - 2026-10-08

### Changed
- `Pasos` centers each step: every step takes the same width, with its circle and text centered in its column, and the connector runs from circle center to circle center (primary up to the current step). Before, steps were left-aligned and the line hung off the right of each circle, so the indicator looked pushed to the left inside a dialog. It stays horizontal on mobile and hides the descriptions there so the titles fit in one row.

## [0.1.6] - 2026-10-08

### Added
- `SEGMENTADO` / `SEGMENTO` recipes for the segmented control of a filter bar. `Tabs estilo="segmentado"` uses them, and so can a row of links to filtered views, because the active segment is marked by either `data-active` (base-ui Tabs) or `aria-current="page"` (a link). Before, the style lived only inside `Tabs`, so the khipu portal had hand-built two versions at three different heights.

### Fixed
- The segmented `Tabs`, `Toolbar` and `BloqueCodigo` language selector declared an `h-8` box but did not fit their own items: with the border and `p-1`/`p-0.5` there were 22–26 px left for 24–28 px items, which overflowed the box. Padding goes to `p-0.5` and the code-block segments to `h-6`, measured at 32 px in the browser. `SEGMENTADO` uses `min-h-8`, so a long list wraps instead of overflowing.

## [0.1.5] - 2026-10-08

### Added
- A recipe for every height in the scale, so no consumer has to override one with `cn(RECIPE, "h-N")`: `BOTON_DESTRUCTIVO` (`h-10`), `BOTON_PRIMARIO_PIE` / `BOTON_SECUNDARIO_PIE` / `BOTON_DESTRUCTIVO_PIE` for the documented `h-9` dialog/panel/step footer, and `CAMPO_FILTRO` (`CAMPO` at `h-8`). An audit of the khipu portal found 80 such overrides, the design system itself had 20 (gallery, demo dialog, `DialogoConfirmacion`, `EntradaFecha`, `EntradaMonto`), and that is how controls in the same row ended up at different heights.
- `SelectTrigger` `size="campo"` (`h-10`): a select can now sit next to a `CAMPO` in a form at the same height. Before, the only sizes were `h-7` and `h-8`.
- `npm run lint` now runs `scripts/verificar-alturas.mjs`, which fails on any height override applied to a control recipe and names the file and line.

### Changed
- `ACCION_PRINCIPAL`, `ACCION_SECUNDARIA` and `CONTROL_FILTRO` moved to `lib/estilos.ts` with the rest of the scale. `nav/top-bar.tsx` and `patrones/pie-tabla.tsx` re-export them, so existing imports keep working.
- `DialogoConfirmacion` uses the footer recipes. Its destructive button now takes `text-destructive-foreground` instead of `text-white`: in dark mode the red is light, and white text on it was hard to read.
- `EntradaFecha` and `EntradaMonto` use `CAMPO_FILTRO` for `variante="filtro"` instead of overriding `CAMPO`'s height.

## [0.1.4] - 2026-09-22

### Changed
- `EntradaFecha` and `EntradaMonto` accept `variante="filtro"` to drop from `h-10` to `h-8`, mirroring the API `StepperNumerico` already had. Both applied `CAMPO` to their inner input, so a consumer could not shrink them from the outside. For dense forms — a dialog holding client, item table and totals in one view — 8 px per control decides how many rows fit without scrolling. Default stays `"campo"` (`h-10`), so existing usage is unchanged.

## [0.1.3] - 2026-09-18

### Added
- CLI (`cli/khipu.mjs`, `khipu-ds add`/`list`) to copy a single component and its transitive dependencies (other components + `lib/`) into a consumer project, shadcn/ui-style, without publishing this design system as an npm package. Runnable via `npx github:bacsystem/khipu-design-system add <component>` or locally.
- Auto-generated component registry (`registry/registry.json`, built by `scripts/build-registry.mjs` from each component's actual imports) that the CLI resolves against — regenerated from source, never hand-maintained.

## [0.1.2] - 2026-09-17

### Added
- Autocomplete (formularios/): free-text search with suggestions over `base-ui/autocomplete`, distinct from Combobox's forced selection
- Toolbar (ui/): grouped action bar with roving-tabindex keyboard navigation over `base-ui/toolbar`
- Drawer (ui/): mobile bottom sheet with native swipe-to-dismiss over `base-ui/drawer`

## [0.1.1] - 2026-09-17

### Added
- Unified height scale (28/32/40px) across all interactive controls, documented in docs/design-system.md §4
- Spinner, ProgresoLineal, ProgresoCircular, BotonAsync (feedback)
- Avatar, AvatarGroup, Popover, Buscador
- StepperNumerico, EntradaRangoFechas
- Multi-row selection + bulk actions in TablaDatos
- Separator, Kbd, GrupoBotones, Contrasena (password with strength meter)
- HoverCard, ScrollArea, Deslizador (slider), Banner

### Fixed
- Responsive overflow bugs (CabeceraSeccion missing min-w-0, TopBar breakpoint collision at 768px)
- disabled+hover pointer-events conflict across 8 button recipes
- React "missing key" warning when a Server Component element crosses into a Client Component as a static sibling (TopBar)
- Off-center search icon in Buscador
- Missing/English accessible labels: GrupoBotones, Deslizador, StepperNumerico, Sheet's default close button, Pagination component

## [0.1.0] - 2026-09-16

### Added
- Initial release: design tokens (light/dark), base components (ui/), navigation (nav/), patterns (patrones/), feedback, forms, navigation and data components
