---
name: khipu design system
version: 2026-11-01
colors:
  background: '#eceef1'
  foreground: '#16181d'
  card: '#ffffff'
  popover: '#ffffff'
  primary: '#16181d'
  on-primary: '#ffffff'
  secondary: '#f4f5f7'
  muted: '#f4f5f7'
  muted-foreground: '#5d6170'
  texto-terciario: '#666a76'
  acento: '#d4f06b'
  acento-texto: '#2f3a07'
  acento-2: '#cfe2fb'
  acento-2-texto: '#1d4f91'
  acento-3: '#f8ec84'
  accent: 'color-mix(acento 30%, #ffffff)'
  accent-foreground: '#2f3a07'
  border: 'rgba(16, 17, 20, 0.08)'
  input: '#dcdee4'
  ring: '#2f3a07'
  success: '#e5f5c4'
  success-foreground: '#2f6b12'
  warning: '#fdf0c2'
  warning-foreground: '#8a5a00'
  info: '#dcebfd'
  info-foreground: '#1d4f91'
  destructive: '#dc2547'
  destructive-suave: '#fde3e7'
  destructive-texto: '#a3263c'
  codigo: '#16181d'
  codigo-foreground: '#e4e4e9'
  sidebar: '#ffffff'
  sidebar-foreground: '#5d6170'
  overlay: 'rgba(16, 17, 20, 0.32)'
typography:
  sans: Inter
  mono: JetBrains Mono
rounded:
  base: 0.75rem
  lg: 0.75rem
  xl: 1.125rem
  full: 9999px
---

# khipu design system

Reglas de diseño de este repo: tokens, componentes y patrones para aplicaciones Next.js (15.5+ o 16) con React 19, Tailwind v4 y base-ui. Nació en el portal de khipu, así que varios ejemplos hablan de su dominio; las reglas valen para cualquier aplicación. Cuando este documento y el código difieran, se corrige el que esté mal en el mismo cambio.

Fuente de verdad del color, los radios y las alturas: `src/styles/tokens.css` y `src/styles/theme.css`. Recetas de clases: `src/lib/estilos.ts`. Componentes: `src/components/` (primitivos sobre base-ui en `ui/`; el shell en `nav/`).

---

## 1. Principios

- **Precisión funcional.** Bordes de 1 px, rellenos tenues, nada decorativo. Cada línea, pill o borde tiene una función operativa.
- **Densidad legible.** RUCs de 11 dígitos, series `F001-00000126`, montos PEN/USD, hashes y UUIDs conviven en tablas sin ruido: monospace y `tabular-nums` para todo lo numérico/identificador.
- **Estados táctiles.** Hover y foco visibles pero sutiles (`hover:bg-muted`; foco de teclado `FOCO`, un contorno de 2 px de `--ring` separado 2 px; los campos marcan el foco con el borde y el anillo de acento, `FOCO_CAMPO`). Sin sombras pesadas; profundidad por capas y bordes.
- **Honestidad con el backend.** Lo que la API aún no soporta se muestra **deshabilitado con `title="…: próximamente"`**, nunca como funcionalidad fingida (ver §14).
- **Español peruano.** Textos en español; fechas en zona `America/Lima`; "Set" para septiembre.

---

## 2. Tokens de color

Definidos como variables CSS en `:root` (claro) y `.dark` (oscuro) y expuestos a Tailwind vía `@theme inline` (`bg-card`, `text-muted-foreground`, `border-success-border`, …). **Nunca** usar hex directo en componentes: usar el token.

Claro y oscuro **Medianoche** (el tono oscuro por defecto) con la paleta **Lima** (la paleta por defecto). Las otras paletas y tonos oscuros redefinen solo unos pocos tokens (más abajo); los demás se derivan de ellos.

| Token | Claro | Oscuro (Medianoche) | Uso |
|---|---|---|---|
| `background` | `#eceef1` | `#0a0f1c` | Lienzo de la app (en oscuro con dos resplandores radiales del acento) |
| `foreground` | `#16181d` | `#e9eef8` | Texto principal |
| `card` | `#ffffff` | `#111a2c` | Tarjetas, tablas, campos |
| `popover` | `#ffffff` | `#16203a` | Popups, menús |
| `primary` / `-foreground` | `#16181d` / `#ffffff` | `#f4f5f7` / `#0a0b0e` | Acción principal (casi negra; casi blanca en oscuro). El color de la paleta no va en botones |
| `secondary` / `muted` («soft») | `#f4f5f7` | `#19233a` | Bandas de tabla, segmentados, hover de controles |
| `muted-foreground` | `#5d6170` | `#a3afc7` | Texto secundario, iconos neutros |
| `texto-terciario` | `#666a76` | `#8794ad` | Rótulos, pies de tarjeta, ejes, placeholder |
| `acento` / `acento-texto` | `#d4f06b` / `#2f3a07` | igual | Relleno de la paleta y su texto (métrica destacada, ítem activo, barra destacada) |
| `acento-2` / `acento-2-texto` | `#cfe2fb` / `#1d4f91` | igual | Segundo acento: barras base, categorías |
| `acento-3` | `#f8ec84` | igual | Tercer acento (decorativo) |
| `acento-suave`, `acento-2-suave`, `acento-3-suave` | el acento al 30 % sobre blanco | el acento al 14 % sobre `card` | Fondos tenues de acento |
| `acento-superficie` / `-texto` | `acento` / `acento-texto` | acento al 14 % sobre `card` / `acento` | Superficie destacada: en oscuro el acento es luz (superficie teñida + texto pastel) |
| `acento-borde` | `transparent` | acento al 26 % | Borde de la superficie destacada en oscuro |
| `accent` / `-foreground` | `acento-suave` / `acento-texto` | `acento-suave` / `acento` | Fila seleccionada, ítem resaltado de menú, `Button variant="suave"` |
| `ring` | `acento-texto` | `acento` | Anillo de foco (≥ 8:1 sobre tarjeta: el pastel no sirve como anillo) |
| `border` | `rgba(16,17,20,.08)` | `rgba(233,238,248,.07)` | Bordes de controles y divisores |
| `input` | `#dcdee4` | `rgba(233,238,248,.12)` | Borde de campos |
| `success` / `-foreground` | `#e5f5c4` / `#2f6b12` | `#b9e45a` al 13 % / `#b9e45a` | OK, aceptado, activo |
| `warning` / `-foreground` | `#fdf0c2` / `#8a5a00` | `#f3cf5a` al 13 % / `#f3cf5a` | Provisional, BETA, por vencer |
| `destructive-suave` / `destructive-texto` | `#fde3e7` / `#a3263c` | `#f7899b` al 13 % / `#f7899b` | Pills, chips y alertas de error |
| `destructive` / `-foreground` | `#dc2547` / `#ffffff` | `#fb7189` / `#0a0b0e` | Botón destructivo |
| `info` / `-foreground` | `#dcebfd` / `#1d4f91` | `#8fc0f7` al 14 % / `#8fc0f7` | Avisos informativos |
| `codigo` / `-foreground` | `#16181d` / `#e4e4e9` | `#0b1222` / `#e4e4e9` | Fondo de `BloqueCodigo` |
| `chart-1` | `acento-2-texto` | `acento-2` | Serie principal (líneas, sparklines) |
| `chart-base` / `chart-destacado` | `acento-2` / `acento` | `acento-2` al 38 % / `acento` | Barras de una serie y la barra destacada |
| `chart-2..5` | `#10b981 #f59e0b #e11d48 #0ea5e9` | `#27a070 #bf8a26 #dc4a68 #3a88c6` | Series secundarias (semánticas, no cambian con la paleta) |
| `sidebar` / `-foreground` | `#ffffff` / `#5d6170` | `#0f1626` / `#a3afc7` | Sidebar flotante |
| `sidebar-primary` / `-foreground` | `acento-superficie` / `-texto` | `acento-superficie` / `-texto` | Ítem activo del sidebar |
| `borde-tarjeta` / `brillo-tarjeta` | `transparent` / ninguno | `foreground` al 7 % / brillo interior arriba | Tarjeta sin borde en claro; borde fino y brillo en oscuro |
| `sombra-elevada` | `0 10px 24px -10px rgba(16,17,20,.14)` | sombra profunda | Hover de `TARJETA_ELEVABLE` |
| `overlay` | `rgba(16,17,20,.32)` | `rgba(0,0,0,.6)` | Fondo de diálogos/sheets |

### Paletas

Cada paleta (`html[data-paleta="…"]`, elegida por el usuario: ver «Apariencia» en §20) redefine solo los cinco acentos. Lima no tiene bloque: es `:root`.

| Paleta | `acento` / `acento-texto` | `acento-2` / `acento-2-texto` | `acento-3` | Contraste texto/relleno |
|---|---|---|---|---|
| `lima` (por defecto) | `#d4f06b` / `#2f3a07` | `#cfe2fb` / `#1d4f91` | `#f8ec84` | 9.53 · 6.17 |
| `indigo` | `#c9c8ff` / `#23215e` | `#cdeee9` / `#0f5a52` | `#ffdcc2` | 9.09 · 6.53 |
| `oceano` | `#9fe3dc` / `#0b3d3a` | `#d3e4fd` / `#1d4f91` | `#ffe7a0` | 8.32 · 6.31 |
| `coral` | `#ffc6b3` / `#5a1d0c` | `#e3dafb` / `#4a2b8c` | `#fbe39b` | 8.65 · 7.78 |
| `violeta` | `#dacbff` / `#34146b` | `#c6efdf` / `#0f5b40` | `#ffd3e6` | 9.58 · 6.49 |

### Tonos del modo oscuro

Cada tono (`.dark[data-oscuro="…"]`) redefine superficies y textos; Medianoche no tiene bloque: es `.dark`. Contraste sobre tarjeta.

| Tono | Lienzo | Tarjeta | `soft` | Principal | Secundario | Terciario (tarjeta / soft) |
|---|---|---|---|---|---|---|
| `medianoche` (por defecto) | `#0a0f1c` | `#111a2c` | `#19233a` | `#e9eef8` (14.94) | `#a3afc7` | `#8794ad` (5.69 / 5.12) |
| `grafito` | `#111214` | `#1a1b1f` | `#232529` | `#eceef2` (14.81) | `#a9abb3` | `#8e9099` (5.41 / 4.82) |
| `tintado` | acento 5 % sobre `#0b0c10` | acento 6 % sobre `#15171b` | acento 8 % sobre `#1d2025` | `#eceef2` (13.53–13.73) | `#a2a6b2` | `#979ba7` (5.66–5.74 / 4.81–4.92) |

Tintado depende de la paleta: sus superficies se tiñen con el acento, y el verificador lo calcula para las cinco.

### Contraste

Texto ≥ 4.5:1 y anillo de foco ≥ 3:1 en las **20 combinaciones** (5 paletas × claro + 3 tonos oscuros). `npm run check:contraste` (`scripts/verificar-contraste.mjs`, dentro de `npm run lint`) lee cada bloque de `src/styles/tokens.css`, resuelve los `color-mix` y mide 49 pares por combinación (980 en total): `fg/bg`, `fg/card`, `muted/bg|card|popover|soft`, `terciario/bg|card|soft|popover`, `primary-foreground/primary`, `accent-foreground/accent`, `acento-texto/acento`, `acento-2-texto/acento-2`, `acento-superficie-texto/acento-superficie`, los estados, el par invertido `bg/fg`, el sidebar, `codigo`, el valor con tono de `Metrica`/`Kpi` sobre `card|soft`, el anillo `ring/card|background|popover`, el punto de la pill `info`, los bordes `chart-trazo-*/card` de los gráficos y la distancia de color entre series contiguas. Falla con la combinación, el par y la razón si alguno baja del mínimo.

| Combinación | Par más bajo | Razón | Anillo de foco (mínimo) |
|---|---|---|---|
| Claro (las 5 paletas) | `texto-terciario` / lienzo | 4.65 | 10.37 (lienzo) |
| Medianoche (las 5) | `texto-terciario` / `soft` | 5.12 | 10.13 (popover) |
| Grafito (las 5) | `texto-terciario` / `soft` | 4.82 | 10.09 (popover) |
| Tintado | `texto-terciario` / `soft` | 4.81 (Lima) – 4.92 (Índigo) | 9.21 (popover) |

Los rellenos pastel de superficie (1.3–1.6 sobre blanco) son decorativos: todo estado que transmiten también va en texto o icono con color AA.

Regla de tonos para estado: **verde** = aceptado/activo, **ámbar** = provisional/BETA/observado, **rojo** = error/rechazo/acción destructiva, **neutro** (`secondary` + `muted-foreground`) = en proceso, inactivo, revocado. El rojo de pills, chips y avisos usa `bg-destructive-suave` + `text-destructive-texto`: `text-destructive` sobre un rojo tenue no llega a 4.5.

---

## 3. Tipografía

- **Inter** (`--font-sans`) para toda la interfaz, con los rasgos `font-feature-settings: "cv11", "ss01", "ss03"` en `body`. **JetBrains Mono** (`--font-mono`, pesos 400/500/600) **solo** para correlativos (`F001-00000136`), ids, llaves y código. Fechas, montos, RUC y cantidades van en Inter con `tabular-nums`. Las dos se cargan con `next/font/local` en `<html>` (`src/app/layout.tsx`) desde `src/app/fonts` (woff2 `latin` con su licencia OFL), así que el build no descarga nada.
- Tamaños con nombre en `@theme` (utilidades de Tailwind v4 que traen su interlineado, y las nuevas también su peso y tracking):

| Utilidad | Tamaño / interlineado | Peso | Tracking | Uso |
|---|---|---|---|---|
| `text-etiqueta` | 11.5 / 16 px | 500 | 0 | Ayudas, pies de tarjeta, ejes, pills, rótulos |
| `text-control` | 13 / 20 px | 500 | −0.005em | Botones, campos, menús, segmentos, celdas |
| `text-cuerpo` | 13 / 20 px | 400 | 0 | Texto base (`body`), cuerpo de diálogo |
| `text-titulo` | 14.5 / 20 px | 620 | −0.014em | Títulos de tarjeta, diálogo y panel |
| `text-titulo-pagina` | 21 / 24 px | 650 | −0.028em | `h1` de página |
| `text-metrica` | 22 / 26 px | 650 | −0.035em | Valor de métrica y KPI (`tabular-nums`) |
| `text-metrica-texto` | 18 / 26 px | 620 | −0.02em | Valor de métrica que es una palabra: un estado, un entorno, un código (`Metrica texto`) |

**Escala display** (solo páginas de marketing: landing, registro público; nunca dentro de la app). Fluida con `clamp`, sin breakpoints en quien la usa: cada token crece con el ancho de la ventana en su rango (tabla) y queda fijo fuera de él. **Zoom:** el mínimo, el máximo y el término en `rem` escalan con el zoom del texto, pero no en proporción: a 1280 px, con la raíz al 200 %, el hero crece ×1.43 (60 → 86 px) y la sección ×1.53 (42 → 64 px); el ×2 llega hacia el 340 % de zoom en el hero y hacia el 300 % en la sección. Se usa con su receta de `lib/estilos.ts`, que añade `font-heading` y el corte de palabras largas: `wrap-anywhere` (`overflow-wrap: anywhere`) corta «Interoperabilidad» a 320 px en cualquier idioma y, a diferencia de `wrap-break-word`, reduce también el ancho mínimo del título dentro de un grid o un flex, así que no se sale; `hyphens-auto` solo añade el guion, y solo si el documento declara un `lang` que el navegador sepa separar; el color lo pone la página (`cn(TITULO_DISPLAY, "text-foreground")`).

| Utilidad | Receta | Tamaño / interlineado | Crece entre | Peso | Tracking | Uso |
|---|---|---|---|---|---|---|
| `text-display` | `TITULO_DISPLAY` | 36 → 60 px / 1.05 | ~482 y ~1027 px | 800 | −0.025em | `h1` del hero de una landing |
| `text-display-seccion` | `TITULO_DISPLAY_SECCION` (+ `text-balance`) | 28 → 42 px / 1.15 | ~482 y ~1025 px | 700 | −0.025em | `h2` de cada sección de una landing |

Reglas:

- **Rótulos en mayúsculas solo con `ROTULO`** (`lib/estilos.ts`): `text-etiqueta font-semibold uppercase tracking-[0.04em] text-texto-terciario`, para encabezados de tabla (`CABECERA_TABLA`) y de grupo del menú. Las etiquetas de dato y de sección (`TITULO_SECCION`, `ETIQUETA_DATO`) siguen en tipo oración.
- **Mono solo para identificadores.** Ni las ayudas de campo ni los montos van en mono.
- **Números:** `tabular-nums` en todo dato numérico; montos en 650.
- El texto terciario nunca baja de 4.5:1 (§2 «Contraste»).
- `npm run check:tipografia` prohíbe en `src/components`, `src/app` y `src/lib` los tamaños sueltos (`text-[Npx]`), los de Tailwind (`text-sm`, `text-base`…, también en los primitivos de `components/ui/`) y `uppercase` o el tracking ancho fuera de `src/lib/estilos.ts`. Una línea que necesite un literal en mayúsculas lleva el comentario de exención `tipografia-ok`. `cn` (`src/lib/utils.ts`) conoce la escala, `titulo`, `titulo-pagina` y la display incluidos, así que no confunde un tamaño con un color al combinar clases.

---

## 4. Espaciado, radios y elevación

- **Base 4 px.** Paddings habituales: `p-1` (popups), `px-2 py-1.5` (ítems), `px-3/px-4 py-2` (celdas), `px-4 py-3` (cabeceras de tarjeta), `px-5 py-4` (cabecera/cuerpo de diálogo), `p-4 md:p-6` (main).
- **Separación entre bloques de página:** `gap-3` (12 px); padding de tarjeta 13–15 px. Ancho máximo del contenido: `max-w-[1520px] mx-auto`. Las dos cosas juntas son la receta `CONTENEDOR_PAGINA`; la cabecera de una página sin título en la barra superior es `CabeceraPagina` (con `EnlaceVolver` en un detalle).
- **Radios:** `--radius: 0.75rem`. `rounded-lg` = 12 px en campos, selects, textareas y bandas de tabla; `rounded-xl` = `calc(var(--radius) * 1.5)` = 18 px en tarjetas, tablas, popovers, menús, diálogos y toasts. Botones, chips, pills de estado, segmentados, ítems de menú, ítems del sidebar y paginación son **píldora** (`rounded-full`), igual que avatares y puntos.
- **Elevación:** variables de tema (`--sombra-*` en `:root` y `.dark`) expuestas en `@theme inline` como `--shadow-xs/sm/md/lg`, para que `shadow-sm` etc. cambien con el modo:

| Nivel | Claro | Oscuro | Uso |
|---|---|---|---|
| `xs` | `0 1px 2px rgba(16,16,24,.05)` | `inset 0 1px 0 rgba(255,255,255,.04), 0 1px 2px rgba(0,0,0,.4)` | Controles, botones |
| `sm` | `0 1px 2px rgba(16,16,24,.06), 0 1px 3px rgba(16,16,24,.04)` | `inset 0 1px 0 rgba(255,255,255,.04), 0 1px 3px rgba(0,0,0,.45)` | Tarjetas, tablas |
| `md` | `0 4px 12px -2px rgba(16,16,24,.08), 0 2px 4px -2px rgba(16,16,24,.05)` | `inset 0 1px 0 rgba(255,255,255,.05), 0 8px 24px -4px rgba(0,0,0,.6)` | Popups, menús |
| `lg` | `0 16px 40px -8px rgba(16,16,24,.16), 0 4px 12px -4px rgba(16,16,24,.08)` | `inset 0 1px 0 rgba(255,255,255,.06), 0 24px 48px -12px rgba(0,0,0,.7)` | Diálogos, sheets, toasts |

  `shadow-xs` en controles, `shadow-sm` en tarjetas, `shadow-md` + `ring-1 ring-border` en popups, `shadow-lg` en diálogos, sheets y toasts; diálogos sobre `bg-overlay`. Nada más alto que eso.
- **Bordes:** `border-border` en contenedores y controles; solo dos opacidades, `border-border/80` en cabeceras de tabla, línea de tiempo y top bar, y `border-border/60` en divisores internos (filas, cabecera y pie de diálogo, tarjetas del sidebar). Ninguna otra.
- **Foco:** un único contorno, la receta `FOCO` de `lib/estilos.ts`: 2 px de `--ring` entero, separado 2 px del control (`focus-visible:outline-2 outline-solid outline-offset-2 outline-ring`). Llega a 3:1 contra el fondo, la tarjeta, el popover, `secondary`, `accent` y el sidebar en todas las paletas y tonos (`check:contraste`, `scripts/tests/foco-contraste.test.mjs`). Es un `outline` y no una sombra `ring`, para que se vea también en el modo de colores forzados. Dentro de un contenedor que recorta (pestañas, segmentos, filas con scroll) va hacia dentro: `FOCO_INTERIOR` (`-outline-offset-2`). La excepción es un campo con error: su anillo sigue siendo rojo y el foco de teclado añade un contorno separado (`FOCO_ERROR_CAMPO`, §10). Sobre una superficie invertida (la barra de selección de `TablaDatos`, `bg-foreground`) `--ring` no sirve: `FOCO_INVERTIDO`, el contorno hacia dentro en `--background` (15:1 como mínimo contra la barra).

### Escala de alturas

**Altura única de control: `h-control` (32 px; 34 px hasta 0.5.2).** El token es `--spacing-control: 2rem` en `@theme` (`src/styles/theme.css`), así que Tailwind genera `h-control`, `min-h-control` y `size-control`. Todo control interactivo —botón, input, select, buscador, filtro, grupo de botones (`GrupoBotones`), stepper, acción de fila de tabla, paginación, pie de diálogo, menú «⋯» de fila— mide `h-control` (o `size-control` si es solo un icono). Así cualquier par de controles puesto lado a lado queda alineado, en una barra, en un formulario o en una fila de tabla, sin elegir entre escalas.

| Pieza | Altura | Recetas / componentes |
|---|---|---|
| Control | **`h-control`** (32 px) | `ACCION_PRINCIPAL/SECUNDARIA`, `CONTROL_FILTRO`, `CAMPO` (`Entrada`, `SelectCampo`, `Combobox`, `Autocomplete`, `EntradaFecha`, `EntradaMonto`, `EntradaDecimal`, `<select>` nativo con `SELECT_NATIVO`), `BOTON_PRIMARIO/SECUNDARIO/DESTRUCTIVO`, `GRUPO_CAMPO` (`GrupoEntrada`), `Button` (todos los tamaños salvo `xs`), `ui/Input`, `SelectTrigger` (todos los `size`), `StepperNumerico`, `PieTabla`, `SelectorPorPagina`, `ConfirmacionEnLinea`, `MenuAcciones`, `Toolbar`, `GrupoBotones` |
| Contenedor segmentado | **`h-control`** (32 px) con ítems `h-7` y `p-0.5` | `Toolbar`, `GrupoBotones`, `SelectorPorPagina`, `Segmentado` de `BloqueCodigo`: por fuera miden lo mismo que cualquier control |
| Fila segmentada | **34 px** (ítems `h-7` + 3 px de relleno; `min-h-control` es el suelo) | `SEGMENTADO`/`SEGMENTO` (`Tabs estilo="segmentado"`, `TabsRuta`) y `ThemeToggle`: excepción a propósito, como `ACCION_FLOTANTE` y `CASILLA`. Es una fila de navegación que se desplaza (`DESPLAZABLE_X`) y necesita 3 px de aire para el foco hacia dentro y la sombra del activo. Puede compartir barra con controles de 32 px (la barra de filtros de §12 la pone junto a los `Select` de `CONTROL_FILTRO`): la barra los centra con `items-center` y la diferencia queda en 1 px arriba y 1 px abajo. Ver «Desborde» en Tabs |
| Casilla | 18 px (`size-[18px]`) | `CASILLA` (`Casilla` y la columna de selección de `TablaDatos`): no es un control de formulario de la fila, va al lado de un texto; no usa `h-control` |
| Dentro de otro control | `h-6`/`h-7` | `Button` `size="xs"`/`"icon-xs"`, un `SelectCampo` hijo directo de una acción de `GrupoEntrada` (lo compacta el slot por CSS, 28 px) y el selector de moneda de `EntradaMonto`: solo van dentro de un control de `h-control`, nunca sueltos en una fila |

**CLI para consumidores (`khipu-ds verificar`).** Los chequeos de arriba (`check:tipografia`, `check:alturas`, `check:contraste`) son del propio kit y corren sobre `src/` de este repo. Una app que consume el kit usa `khipu-ds verificar` (`cli/verificar.mjs`): comparte con el kit las reglas de tipografía y de alturas (`cli/reglas.mjs`, una sola fuente), añade las reglas `estilos` (valores arbitrarios, colores literales, paleta, `z-*`, sombras y radios fuera de escala, `duration-*`, `style` inline, `font-mono` en montos) e `iconos`, y una baseline por archivo + regla + coincidencia que solo puede bajar. Las excepciones del kit (`salvoRecetas` en `lib/estilos.ts`, la exención `tipografia-ok` por subcadena) no existen para el consumidor, que exime con un comentario `// <grupo>-ok` que se cuenta. `contraste` no se ofrece al consumidor: verifica los tokens del kit. Uso, reglas y baseline en el [README](../README.md#verificar-tu-app-khipu-ds-verificar).

**Nunca se sobrescribe la altura de una receta con `cn(RECETA, "h-N")`**, y toda receta de control de `lib/estilos.ts` mide `h-control` (salvo `ACCION_FLOTANTE`, 56 px, `CASILLA`, 18 px, y la fila `SEGMENTADO`, 34 px). `npm run lint` lo verifica (`scripts/verificar-alturas.mjs`) y falla con el archivo y la línea. La única sobrescritura permitida es `h-auto` (el textarea de `Entrada`, que crece con su contenido). Un control escrito a mano junto a uno del kit usa `h-control`, nunca `h-9` (los 36 px de 0.4).

**Compatibilidad (0.2.0):** las variantes de altura anteriores se conservan para no romper imports, pero ya no cambian la altura: `CAMPO_FILTRO` es `CAMPO`, `BOTON_*_PIE` son `BOTON_*`, `variante="filtro"`/`"campo"` de `StepperNumerico`/`EntradaFecha`/`EntradaMonto` y `size="sm"`/`"lg"` de `Button`/`SelectTrigger` miden `h-control`. En código nuevo usa las recetas sin sufijo.

### Objetivo táctil

Los controles miden 32 px, que cumple WCAG 2.5.8 (AA: 24×24). Con el dedo, un botón de icono de 32 px, y más uno de 18 px como la X de un toast, es difícil de acertar. **`OBJETIVO_TACTIL`** (`lib/estilos.ts`) amplía el área que acepta el toque a **44×44 px** (`--spacing-objetivo-tactil`, WCAG 2.5.5) solo con puntero grueso (`pointer-coarse:`). Lo hace con un `::after` invisible, centrado y de al menos 44 px, así que el tamaño que se ve no cambia. Con mouse no hace nada.

- **Va por defecto** en los botones de icono **sueltos**, porque ahí el halo de 6 px (13 px en la X de 18 px) no tapa a otro objetivo: la X de `DialogContent`, `SheetContent` y `PanelLateral`, `MenuAcciones` («⋯»), la hamburguesa de `MobileNav`, la X de `Toast`, `Banner` y `PopoverHeader`, y mes anterior/siguiente del `Calendario`.
- **No va** donde los controles están juntos o recortados: los números de `PieTabla` y `Pagination` (`gap-0.5`), segmentados, `Toolbar`, `GrupoBotones`, `StepperNumerico` (el grupo es `overflow-hidden` y el halo pisaría el input), los botones dentro de un campo (limpiar, ojo de `Contrasena`) y la base de `Button`, que se usa en grupos. Ahí un halo tapa al vecino: donde se superponen, el toque se lo lleva el que va después en el DOM. La solución es separar o agrandar el control, no el halo.
- **En un botón de icono propio**, si está suelto, `cn(OBJETIVO_TACTIL, …)`. La receta trae `relative`: ponla primera para que un `absolute` propio la pise. El halo se recorta dentro de un contenedor `overflow-hidden`.
- **Cómo probarlo:** en Chrome DevTools, modo dispositivo con un teléfono (que emula `pointer: coarse`), toca justo fuera del borde visible del botón: también responde.

No son controles y conservan su altura: las pestañas subrayadas de `Tabs` (`h-10`, una franja de navegación), la cabecera de `Table` (`h-8`), la entrada de la `Paleta` (`h-11`) y las piezas decorativas (avatares, iconos de sección, logo).

---

## 5. Layout (shell privado)

`src/app/(privado)/layout.tsx`:

```
┌──────────────┬────────────────────────────────────────────┐
│ Sidebar      │ Top bar (h-14, sticky, bg-card/80 blur)    │
│ w-60 sticky  ├────────────────────────────────────────────┤
│ h-screen     │ main  p-4 md:p-6  overflow-x-auto           │
│ (md+)        │   ┌ fila de métricas ─────────────────┐    │
│              │   ├ tabla / tarjetas (gap-4) ─────────┤    │
│              │   └───────────────────────────────────┘    │
└──────────────┴────────────────────────────────────────────┘
```

- **Desktop (md ≥ 768):** sidebar flotante de **248 px** (216 px hasta 0.5.2: cortaba el nombre de la empresa y el correo): tarjeta (`bg-sidebar`) con radio 18 px y 12 px de margen sobre el lienzo, `overflow-hidden`: la tarjeta no se desplaza, solo la navegación (§6).
- **Móvil:** el sidebar se oculta; la top bar muestra un botón hamburguesa que abre el mismo `SidebarContent` en un `Sheet` lateral (`nav/mobile-nav.tsx`), con el mismo pie fijo (su hijo debe ser el `SidebarContent` directo: un contenedor intermedio sin altura rompe el pie fijo).
- **Tablet con rail (`Shell rail="auto"`, 768–1279 px):** el sidebar se pliega a **64 px** (columna de 76 px con el margen): ítems de solo icono (`size-10`, el activo en relleno `PESO_ICONO_ACTIVO`) con `Tooltip` a la derecha y el nombre como texto `sr-only`, sin títulos de grupo ni grupos plegados (aplanados y sin `inert`), la marca reducida a su icono, sin chip ni pie, y el selector de contexto y el usuario como avatar (sus menús se abren a la derecha, 256 px). `BotonRail` en la cabecera (`aria-expanded`, `aria-controls="khipu-sidebar"`) lo expande o lo contrae en cualquier ancho desde md y lo recuerda en `localStorage["khipu-sidebar-rail"]` (`"rail" | "expandido"`, copiado a `html[data-rail]` por `ScriptDiseno`). Lo decide CSS con la variante `rail:` (`theme.css`: md–xl salvo `data-rail="expandido"`, o `data-rail="rail"` desde md; solo bajo `[data-khipu-rail="auto"]`), sin parpadeo. Con `"nunca"` (por defecto) nada cambia.
- **Móvil con barra inferior (`BarraInferior`, ≤ 767 px):** sin sidebar ni hamburguesa. `<nav aria-label="Navegación principal">` pegada abajo (`sticky`, **en el flujo**, así que no tapa contenido) con hasta 4 entradas que pone la app (≥ 44 px, `min-h-12`; la activa por prefijo con `aria-current="page"` y fondo `sidebar-primary`), «Más» (cajón `MobileNav` con el `SidebarContent` completo: foco atrapado, Escape y fondo cierran, el foco vuelve al botón) y una acción opcional redonda (`ACCION_PRINCIPAL`, 56 px, `aria-label`) sobre la barra con su hueco reservado. Respeta `env(safe-area-inset-bottom)`; los toasts suben por encima (`--khipu-reserva-inferior`). `TopBar migaComoTitulo={false}` deja la miga como texto de ubicación.
- **Textos traducibles:** los de un ítem sin `href` («Pronto» y «{ítem}: próximamente») van en `SidebarNav textos={{ pronto, proximamente }}` (`SidebarContent textosNav`) y `BarraInferior etiquetaProximamente`; la paleta ⌘K admite `etiqueta` y `textoSinResultados`. La paleta sigue el patrón combobox de WAI-ARIA (`Autocomplete` de base-ui en línea): el foco no sale del buscador, ↓ y ↑ mueven la opción activa (`aria-activedescendant`), Enter la ejecuta y Tab no pasa por las opciones (#293).
- **Contenido:** `grid grid-cols-1 gap-3 max-w-[1520px] mx-auto min-w-0`. Las tablas pueden desbordar horizontalmente dentro de su contenedor (`overflow-hidden rounded-xl` + `Table` con scroll), la página nunca.

---

## 6. Sidebar (`SidebarContent` en `nav/sidebar.tsx`)

De arriba abajo:

1. **Cabecera (h-14, `border-b`)**: `LogoMarca` (icono 32 px con gradiente `from-primary to-primary-light`, tres nudos de khipu, texto "khipu" + ".pe" en primary) y chip `UBL 2.1` (`font-mono text-etiqueta`, `bg-secondary`).
2. **Selector de contexto** (`SelectorContexto` en `nav/selector-contexto.tsx`; en el portal, el selector de empresa): tarjeta `rounded-lg border-border/60 bg-muted/80 p-2`, avatar cuadrado 24 px `bg-primary` con inicial, `nombre` en `text-control font-medium` + `detalle` en `font-mono text-etiqueta` (en el portal, la razón social y el RUC), `CaretUpDownIcon`. Popup del **mismo ancho que el disparador** (`w-(--anchor-width)`), etiqueta en tipo oración, prop `etiqueta` (por defecto «Cambiar de contexto»; la demo pasa «Cambiar de empresa»), filas con `data-highlighted:bg-accent/70`, check en primary a la derecha.
3. **Navegación** (`nav/sidebar-nav.tsx`): grupos con etiqueta `text-etiqueta font-medium text-muted-foreground` en tipo oración ("Emisión & SUNAT", "Configuración"). Ítem: píldora `rounded-full px-3 py-[7px] text-control`, icono Phosphor 18 px duotono. Estados: activo → píldora `bg-sidebar-primary text-sidebar-primary-foreground` (el acento de la paleta; en oscuro, superficie teñida con borde `acento-borde`) que se desliza entre ítems, icono relleno (`fill`); hover → `bg-sidebar-accent`; **pendiente** → texto `muted-foreground/50`, `cursor-not-allowed`, chip «Pronto» (`text-etiqueta font-medium`, `bg-secondary`, en tipo oración).
   **Grupos colapsables** (`GrupoNav colapsable`, `abiertoPorDefecto`, `id`): el rótulo del grupo pasa a ser un botón (`aria-expanded`, `aria-controls`, `title` «Expandir/Contraer {grupo}», traducible con `textos`) con un caret `CaretDownIcon` bold que gira 180° al abrir. El grupo con la ruta activa se abre solo; el estado se recuerda en `localStorage` (`khipu-sidebar-grupos`, dentro de `try/catch`). El despliegue anima `grid-template-rows` con `motion-safe:` y un grupo cerrado es `inert`. Úsalos cuando el menú tenga más de ~15 ítems; un grupo sin la opción es fijo, como siempre. **Acordeón** (`SidebarNav acordeon`, `SidebarContent acordeonNav`): a lo más un grupo colapsable abierto; abrirlo desde su título o llegar a una ruta suya pliega el anterior, y si el estado recordado o varios `abiertoPorDefecto` traen más de uno, se muestra solo el de la ruta activa (o el primero). Úsalo cuando varios grupos abiertos a la vez obligan a desplazar el menú; sin la opción, cada grupo se abre y se cierra por su cuenta, como siempre.
4. **Pie (`border-t p-3`, `shrink-0`)**: siempre visible, fuera del scroll de la navegación (el scroll es `min-h-0 flex-1 overflow-y-auto` y la cabecera, el selector y el pie son `shrink-0`): tarjeta "Plan y consumo" deshabilitada (barra de progreso vacía, `— / —`, `opacity-60`, `title` próximamente) y el **menú de usuario** (§7).

## 7. Menú de usuario (`nav/menu-usuario.tsx` + `ui/menu.tsx`)

- **Disparador**: tarjeta `rounded-xl bg-secondary` con avatar redondo en el acento (`bg-acento text-acento-texto`), nombre y correo, y `CaretUpDown` en bold.
- **Popup** (`side="top"`, **ancho = disparador**, nunca más ancho que el sidebar): cuenta (fila `bg-accent` con avatar, nombre, correo, rol y `ShieldCheck`), **Tema** en la misma fila que su rótulo con `ThemeToggle` **solo iconos** (sol, luna, monitor; nombre en `title` y `aria-label`), **«Apariencia…»** (abre `PanelApariencia`), acciones propias y `Cerrar sesión` en `destructive`. **Foto:** `UsuarioMenu.foto` (opcional) se muestra con `Avatar` (`ui/avatar`) en el disparador y en la fila de la cuenta, con `referrerPolicy="no-referrer"` (las fotos de un proveedor como Google no reciben la URL de la app); sin foto o si no carga, las iniciales de `Avatar` («Ana Torres» → «AT»). **Textos traducibles:** `MenuUsuario textos` (menú, «Tu cuenta», «Tema», «Apariencia…» y, en el mismo objeto, los de `PanelApariencia` y `ThemeToggle`); cada nivel pasa los suyos al de abajo y, sin pasar nada, quedan en castellano.
- **`PanelApariencia`** (`nav/panel-apariencia.tsx`): panel derecho de 384 px con Tema (con texto), Paleta, Tono oscuro, Tipografía (con una frase de ejemplo) y Diseño, en muestras grandes. Cada cambio se aplica al instante; la página de atrás cambia en vivo. Ver «Apariencia» en §20.
- **`ui/menu.tsx`** (base-ui `Menu`): `MenuContent` radio 18 (`rounded-xl p-1.5`), `MenuItem` radio 12 con icono duotono, `MenuSeparator` fino, `MenuRadioItem` y `MenuCheckboxItem` (se marca sin cerrar el menú; `menuitemcheckbox` con `aria-checked`, p. ej. las columnas visibles de `TablaListado`). Es el menú de «⋯» de tablas. `lib/ordenar` (`ordenarFilas`) es código común: impórtalo desde ahí en el servidor, no desde `tabla-datos` (archivo de cliente).

---

## 8. Top bar (`nav/top-bar.tsx`)

`sticky top-0 z-20 h-14 border-b border-border/80 bg-card/80 backdrop-blur px-4 md:px-6`, dos zonas:

**Izquierda** (`min-w-0`, nunca se desborda sobre el resto): hamburguesa (solo móvil) → **miga** `Sección / Página` (`text-control`, sección en `muted-foreground/80`, página en `font-heading font-semibold`; `overflow-hidden` para que no pise los pills) → separador vertical `h-4 w-px bg-border` → pill **OSE** (deshabilitada, "sin monitoreo", `opacity-60`, próximamente) → pill de **entorno**: `BETA Sunat` (`border-warning-border bg-warning text-warning-foreground`, punto ámbar) o `Producción` (`bg-foreground text-background`, punto verde).

**Derecha** (`shrink-0`): buscador deshabilitado (`w-64`, `⌘K`, solo `lg+`) → separador → `Exportar` deshabilitado (`sm+`) → **acciones contextuales por ruta**:

| Ruta | Secundarias (`ACCION_SECUNDARIA`) | Principal (`ACCION_PRINCIPAL`) |
|---|---|---|
| `/comprobantes` | — | `Nueva factura` (deshabilitada: se emite por API) |
| `/series` | `Referencia técnica` | `Nueva serie` |
| `/empresa` | `Referencia técnica`, `Probar conexión SUNAT` (deshab.) | `Nueva empresa` |
| `/api-keys` | `Referencia técnica`, `Prueba de emisión` | `Crear API key` |

Regla de espacio: máximo **dos secundarias + una principal**; lo que no cabe va dentro de un diálogo (p. ej. "Documentación API" vive en el pie de los diálogos de API keys). Breakpoints de ocultación: `hidden lg:inline-flex` según prioridad (no `sm`/`md`: el sidebar flotante de 216 px (más su margen) aparece en `md`, así que entre 768–1023 px el ancho real disponible es angosto y cualquier cosa que se revele antes de `lg` compite con la miga y puede solaparse con las acciones).

Recetas (en `lib/estilos.ts`, re-exportadas desde `top-bar.tsx`; también son las de cualquier acción suelta fuera de la top bar):
- `ACCION_PRINCIPAL`: `h-control rounded-full bg-primary text-primary-foreground px-4 text-control font-semibold shadow-xs hover:bg-primary/85`. `--primary` es casi negro (`#16181d`) en claro y casi blanco (`#f4f5f7`) en oscuro: la acción principal no lleva el color de la paleta, que vive en superficies.
- `ACCION_SECUNDARIA`: `h-control rounded-full bg-card px-3.5 text-control font-medium text-foreground ring-1 ring-border hover:bg-secondary`.

El selector de tema **no** está en la top bar: vive en el menú de usuario.

---

## 8b. Notificaciones y pestañas de ruta (`nav/centro-notificaciones.tsx`, `navegacion/tabs-ruta.tsx`)

**`CentroNotificaciones`** — la campana de la top bar. Todo es dato de la app: `notificaciones: Notificacion[]` (`{ id, titulo, descripcion?, fecha /* ISO */, tono?, icono?, href?, categoria?, acciones?, leida }`), `categorias?: { id, etiqueta }[]`, `onLeer(id)`, `onLeerTodas()`, `verTodas?: { href, etiqueta }`, `textos?` (`Partial<TextosNotificaciones>`, valores en `TEXTOS_NOTIFICACIONES_ES`) y `locale?` para las fechas. El kit no guarda el estado de lectura: la app lo actualiza (o llama a su API) en los callbacks y vuelve a pasar la lista.
- **Disparador:** `size-control` redondo (receta `CONTROL_FILTRO`), `aria-label` «Notificaciones, 3 sin leer» (`textos.etiquetaBoton`) y un punto `bg-destructive` solo si hay sin leer (`IndicadorBadge punto="metido"`, 8 px; decorativo: lo que anuncia el lector es el `aria-label`). Con `mostrarCuenta`, en lugar del punto va la cifra con `IndicadorBadge` (tono `error`; «99+» por encima de 99), también solo visual: el nombre accesible no cambia. La cifra va centrada en la esquina del botón y sobresale de él; desde dos cifras («10» a «99+») va 6 px más adentro para caber en los 12 px de margen del `TopBar` en un teléfono, también con una fuente ancha. `data-sin-leer` está en los dos casos mientras haya pendientes; con el punto va en la marca, y con la cifra marca un envoltorio sin caja, así que un selector CSS pensado para el punto no la pinta (la marca es `[data-slot="indicador-badge-marca"]`).
- **Panel:** `Popover` de 360 px (`md:w-90`; ancho completo menos 1 rem bajo `md`), diálogo nombrado por su título, con «N sin leer» como descripción (`aria-live="polite"`). «Marcar todas como leídas» solo con `onLeerTodas` y pendientes. Más de 4 notificaciones visibles → `ScrollArea` de `min(24rem, 60svh)`; con menos, el panel mide su contenido. Vacío → `EstadoVacio` compacto.
- **Fila:** icono en caja del tono (el icono cambia con el tono: no depende solo del color), título (semibold si no leída), descripción a 2 líneas, `<time dateTime>` con `formatearFechaHora` (hora de Lima). Con `href` es un `Link`; sin `href` y sin leer, un `<button>` que la marca en el sitio; leída y sin enlace, texto. Las sin leer llevan un punto y «Sin leer» (`sr-only`). Abrir una sin leer llama a `onLeer(id)`; un clic simple en un enlace cierra el panel (⌘/Ctrl-clic abre otra pestaña y lo deja abierto).
- **Acciones por notificación** (`acciones: { etiqueta, href?, onClick? }[]`): botones `ACCION_SECUNDARIA` bajo la fila, **fuera** de su enlace (no se anidan controles). Con `href` seguro son enlaces, sin él llaman a `onClick`; una sin ninguno de los dos se ignora. Usarlas marca la notificación como leída (`onLeer`).
- **Filtro por categoría** (`categorias` + `Notificacion.categoria`): bajo la cabecera, un `GrupoBotones` «Todas N · SUNAT N · …» con contadores. Sin `categorias` no hay filtro. El estado del filtro es del panel; la cabecera sigue contando las sin leer de **todas**.
- **Seguridad:** el `href` (de la notificación y de sus acciones) solo se acepta si es una ruta de la app (`/x`) o `http(s)://host`; `javascript:`, `data:`, `//host`, `/\host`, cualquier carácter de control (el navegador borra tab y saltos de línea: `/\t/evil.com` llegaría a otro sitio) y `http://` a secas se descartan (`hrefNotificacionSeguro`).
- **Teclado:** Enter/Espacio abre; el foco entra al panel; Tab recorre filas y acciones (el anillo va hacia dentro porque el panel recorta); Esc cierra y devuelve el foco a la campana. Al marcar una como leída el foco queda en su fila (el botón se desmonta, el `<li>` no), y tras «Marcar todas» en el título del panel.
- No usa `usePathname`: no necesita `<Suspense>`. `PanelNotificaciones` / `ContenidoNotificaciones` (el contenido) son públicos pero **solo funcionan dentro de un `Popover`** (su título y descripción nombran el diálogo).
- **Helpers sin `"use client"`** en `lib/navegacion`: `hrefNotificacionSeguro`, `TEXTOS_NOTIFICACIONES_ES`, `etiquetaBotonNotificaciones`; un Server Component los puede llamar (desde un módulo cliente no).

**`TabsRuta`** — pestañas cuyo destino es otra URL (compras → proveedores → órdenes). `items: { href, etiqueta: ReactNode, contador?: number | string, tonoContador?: "ok" | "aviso" | "error" | "info" | "acento" | "neutro", exacto? }[]`, `etiqueta` (nombre de la `<nav>`) y `estilo: "linea" | "segmentado"` (por defecto `"linea"`).
- Es una `<nav aria-label>` con una lista de `Link` y `aria-current="page"` en la ruta actual, **no** `role="tablist"`: cada pestaña es una página, no un panel. Para pestañas de un mismo panel sin cambiar de URL, `Tabs`.
- **Activa** (`indiceActivoRuta`, en `lib/navegacion`, sin `"use client"`): por **segmento** (`/compras` activa `/compras/ordenes` pero no `/comprasx`), ignorando query y hash, y con `exacto` solo la ruta idéntica (úsalo en la pestaña «raíz», o seguiría activa en todas las demás). Si coinciden varias gana la de href más largo: nunca hay dos con `aria-current`. Un `href` que no empieza por `/` (vacío, `?vista=1`, absoluto) no se enciende nunca. `usePathname` incluye el prefijo de idioma si lo hay: los `href` deben llevarlo (con `basePath` no).
- **Look:** el mismo de `Tabs`, de la misma receta (`PESTANA_LINEA_BASE`, `CONTADOR_PESTANA`, `SEGMENTADO` + `SEGMENTO` en `lib/estilos`). `"linea"` es la pestaña subrayada (`h-10`, foco **hacia dentro**: la fila recorta); `"segmentado"` pinta el activo con `aria-current`. Un enlace no tiene indicador deslizante: el subrayado/relleno cambia sin animar. El contador acepta texto corto («SUNAT 13.1») y un tono de estado; el neutro toma el acento en la pestaña activa.
- **Móvil:** la fila se desplaza en horizontal (sin barra a la vista, `overscroll-x-contain`) y la pestaña activa se centra al montar y al cambiar de ruta (`desplazamientoCentrado`, con rectángulos de pantalla; respeta «reducir movimiento»).
- **`usePathname`:** con `cacheComponents` (Next 16) va dentro de `<Suspense>`, igual que `SidebarNav`, `TopBar` y `BarraInferior`.

---

## 9. Botones

### `ui/button.tsx` (cva)
Base (resumida; la lista completa está en `buttonVariants` de `src/components/ui/button.tsx`): `inline-flex items-center rounded-full text-control font-medium`, foco `FOCO` (contorno de 2 px de `--ring` separado 2 px) y `disabled:opacity-50`. Al pulsar se hunde un 2 % con escala (`motion-safe:active:scale-[0.98]`, lo mismo que la receta `PRESION` de `src/lib/estilos.ts`), salvo si abre un menú (`aria-haspopup`); con «reducir movimiento» no se mueve.

| Variante | Estilo | Uso |
|---|---|---|
| `default` | `bg-primary text-primary-foreground hover:bg-primary/80` | CTA en formularios públicos/onboarding |
| `suave` | `bg-accent text-accent-foreground`; hover mezcla `accent` con 8 % de `accent-foreground` | Acción secundaria con presencia, junto a una principal; contraste del texto 7.07 claro / 8.23 oscuro |
| `outline` | `border-border bg-background hover:bg-muted` | Acciones secundarias en formularios |
| `secondary` | `bg-secondary` | Neutro |
| `ghost` | solo hover `bg-muted` | Iconos (hamburguesa, refrescar) |
| `destructive` | `bg-destructive-suave text-destructive-texto`; hover mezcla `destructive-suave` con 12 % de `destructive` | Acciones irreversibles |
| `link` | `text-primary hover:underline` | Enlaces inline |

Tamaños: `default`, `sm` y `lg` miden `h-control` (cambian padding y texto); iconos `icon`, `icon-sm` e `icon-lg` miden `size-control`. `xs` (h-6) e `icon-xs` (24) solo van dentro de otro control (§4).

### Recetas de `lib/estilos.ts` (formularios y diálogos)
- `BOTON_PRIMARIO`: `h-control rounded-full bg-primary text-primary-foreground px-4 text-control font-semibold shadow-xs hover:bg-primary/85` + `PRESION`.
- `BOTON_SECUNDARIO`: `h-control rounded-full bg-card px-4 text-control font-medium text-foreground ring-1 ring-border hover:bg-secondary` + `PRESION`.
- `BOTON_DESTRUCTIVO`: `h-control rounded-full bg-destructive text-destructive-foreground px-4 text-control font-semibold shadow-xs hover:bg-destructive/90` + `PRESION` (el texto va con su token, no `text-white`: en oscuro el rojo es claro y el texto oscuro).
- `ACCION_PRINCIPAL` y `ACCION_SECUNDARIA` (top bar, filtros) también llevan `PRESION`. `PRESION` es `motion-safe:active:scale-[0.98]` (§Movimiento).
- Pie de diálogo, `PanelLateral`, `TarjetaPaso` y `Drawer` usan las mismas; `BOTON_*_PIE` quedan como alias obsoletos (§4).
- Cierre de diálogos informativos: botón `bg-foreground text-background` ("Entendido").

### Acciones dentro de tablas
`inline-flex h-control rounded-lg px-2.5 text-control font-medium` + icono 14 px: neutras en `text-muted-foreground`, destructivas en `text-destructive-texto hover:bg-destructive-suave`, separadas por `|` (`text-border`). Iconos-botón de fila y menú «⋯»: `size-control`, visibles al 80 % y al 100 % en hover de la fila (`group-hover`). La fila crece hasta la altura del control: una acción de fila mide lo mismo que el botón o el filtro de arriba de la tabla.

### Botón copiar (`patrones/boton-copiar.tsx`)
Icono `Copy` → `Check` 1,5 s, `p-0.5 rounded text-muted-foreground/70 hover:bg-secondary`; en filas aparece con `opacity-0 group-hover:opacity-100`. Con `etiqueta` (barras de acciones) muestra además el texto «Copiar» → «Copiado», `inline-flex gap-1.5 rounded-md text-muted-foreground`, y el check pasa a `text-success-foreground` (`patrones/boton-copiar.tsx`).

### Botón deshabilitado + hover (regla obligatoria)
Toda receta que combine un `hover:` con un estado deshabilitado **debe** escribir el hover como `not-disabled:hover:` (no `hover:` suelto), y **no** lleva `disabled:pointer-events-none`: con él `cursor-not-allowed` nunca se vería y el navegador no mostraría el `title` con el motivo del bloqueo. Sin `not-disabled:`, un botón deshabilitado cambiaría de fondo al pasar el mouse (y, si el mouse queda encima cuando pasa a deshabilitado, el `:hover` y el `:disabled` empatan en especificidad). Se usa `not-disabled:` y no `enabled:` para que un enlace con `buttonVariants`, que no tiene `:enabled`, conserve su hover. Un enlace con `aria-disabled` sí lleva `aria-disabled:pointer-events-none`. Aplicado en `BOTON_*`, `ACCION_*`, `buttonVariants` y, por usar esas recetas, `ConfirmacionEnLinea`; lo fija `scripts/tests/cursor-pointer.test.mjs`. Excepción mientras confirma: los dos botones de `ConfirmacionEnLinea` usan `aria-disabled` (con `disabled` el navegador les quitaría el foco), sin `pointer-events-none`, con el mismo atenuado y sin cambio de fondo al pasar el mouse; la acción la frena el componente, y tampoco se encogen al pulsarlos (#279); lo fija `scripts/tests/confirmacion-en-linea-foco.test.mjs`.

`DESHABILITADO` (`lib/estilos.ts`) es el atenuado de `:disabled`; la usan `BOTON_*`, `ACCION_*`, `CAMPO_BASE` y `BotonCerrar`; no cubre `aria-disabled`. Lo fija `scripts/tests/receta-deshabilitado.test.mjs`.

### `BotonAsync` (`patrones/boton-async.tsx`)
Envoltorio de un `<button>` nativo para acciones que llaman a un backend: `pendiente` cambia el icono por `Spinner`, cambia el texto a `textoPendiente` y deshabilita. Agnóstico de receta — la clase (`BOTON_PRIMARIO`, `ACCION_PRINCIPAL`…) se pasa igual que a un botón normal.

### `GrupoBotones` (`ui/grupo-botones`)
Control segmentado para un enum corto, sobre `base-ui/toggle-group`: una parada de Tab y flechas (Inicio y Fin) entre opciones. `etiqueta` nombra el grupo.
- **Una opción** (por defecto): vista, unidad, modo. Controlado (`valor` + `onCambio`), la opción activa no se puede apagar.
- **Varias** (`multiple`): filtros rápidos combinables. `valor` y `onCambio` son listas, se puede dejar sin ninguna y los valores llegan en el orden de `opciones`, no en el del clic; los que ya no estén en `opciones` se descartan en el siguiente cambio. No trae «Todas» ni «Limpiar»: eso lo pone la app.
- Una opción deshabilitada que ya estaba activa sigue activa.

```tsx
<GrupoBotones multiple etiqueta="Filtrar por estado" valor={estados} onCambio={setEstados} opciones={[{ valor: "aceptados", etiqueta: "Aceptados" }, { valor: "observados", etiqueta: "Observados" }]} />
```

### Grupo de acciones y botón dividido (`ui/grupo-acciones`, `ui/boton-dividido`)
- **`GrupoAcciones`**: botones de **acción** unidos con bordes compartidos («Anterior | Hoy | Siguiente»). `orientacion="horizontal"` (por defecto, extremos en píldora) o `"vertical"` (extremos con `rounded-t-lg`/`rounded-b-lg`); `etiqueta` nombra el `role="group"`. Si lo que se elige son **opciones** (una o varias), es `GrupoBotones`, no esto. Cada botón conserva su parada de Tab (no es una `Toolbar`: sin flechas).
- Los hijos son los botones, **directos**: un envoltorio entre medias rompe las esquinas. Usa `Button` de `ui/button` (en los rellenos, su borde transparente deja un filo de separación) o una receta con `ring`/borde; dos `BOTON_PRIMARIO` juntos se verían como uno. Al pulsar no se hunden (abriría una rendija entre vecinos).
- **`BotonDividido`**: acción principal + ▾ que abre un `Menu`. `menu` recibe los `MenuItem`/`MenuLinkItem`/`MenuSeparator` de `ui/menu`; `variant` es la de `Button` y va a los dos; el resto de props (`onClick`, `type`, `form`…) van a la acción principal; `disabled` bloquea los dos (úsalo mientras se envía). El ▾ se nombra con `etiquetaMas` («Más acciones»). El menú abre abajo, alineado a la derecha.

```tsx
<BotonDividido onClick={emitir} disabled={enviando} menu={<><MenuItem onClick={emitirYEnviar}>Emitir y enviar</MenuItem><MenuItem onClick={guardar}>Guardar borrador</MenuItem></>}>
  Emitir
</BotonDividido>
```

---

## 10. Formularios

- **Campo** (`CAMPO`): `h-control rounded-lg border border-input bg-card px-3 text-control` (radio 12 px), placeholder en `texto-terciario`; foco `border-ring ring-3 ring-ring/20`; deshabilitado `opacity-60 cursor-not-allowed`.
  - **`CAMPO_BASE`:** `CAMPO` sin `h-control`, para controles de varias líneas como `AreaTexto`; un control de una línea usa siempre `CAMPO`.
- **Campo compuesto** (`Campo`): etiqueta + control + ayuda o error. `opcional` añade «(opcional)» junto a la etiqueta; `textoOpcional` lo traduce.
- **Campo enlaza su mensaje con el control** (`formularios/campo-contexto`): `Campo` provee por contexto `{ id, invalido, describidoPor }` (un proveedor de cliente en archivo aparte, así `campo.tsx` sigue sin `"use client"` y se usa desde Server Components). Con `error` el control recibe `aria-invalid="true"` y `aria-describedby="<id>-error"`; con solo `ayuda`, `aria-describedby="<id>-ayuda"` y sin `aria-invalid` (`Campo` muestra el error **o** la ayuda, y el id apunta siempre a lo que se pinta). Lo leen solos `Entrada`, `AreaTexto`, `SelectCampo`, `EntradaFecha`, `EntradaMes`, `Contrasena`, `Combobox`, `Casilla`, `EntradaDecimal`, `EntradaHora`, `EntradaFechaHora`, `Autocomplete`, `StepperNumerico`, `Buscador`, `ZonaArchivos`, `Deslizador`, `Interruptor`, `GrupoOpciones` y `EntradaRangoFechas`; basta con que su `id` sea el del `Campo`. Una `Entrada` dentro de un `GrupoEntrada` suma además los ids de sus adornos de texto, después del error o la ayuda. Reglas: (1) **lo que el control recibe por props manda**: `invalido` explícito (también `invalido={false}`) gana sobre el error del campo; (2) los ids de `describidoPor` (y el `aria-describedby` nativo en `Entrada`/`AreaTexto`/`EntradaDecimal`) **se suman** a los del campo sin repetirse (`EntradaDecimal` añade además `<id>-sufijo`); (3) fuera de un `Campo`, o con un `id` distinto, el control se comporta como antes. `EntradaMonto` lo lee igual (`invalido`, `describidoPor`) y suma al `aria-describedby` el id de su propio aviso (`<id>-aviso`).
  - **Control propio:** `const a = useAtributosCampo({ id, invalido, describidoPor });` y `<input id={id} aria-invalid={a["aria-invalid"]} aria-describedby={a["aria-describedby"]} className={CAMPO} />`; `CAMPO` ya pinta el rojo por `aria-invalid` y marca el foco con error. `useCampo()` devuelve el contexto crudo (`null` fuera de un `Campo`) y `resolverAtributosCampo` es la misma regla como función pura. Si el control no usa `CAMPO` ni `SELECT_NATIVO`: un disparador con `FOCO_CAMPO_VISIBLE` añade `ERROR_CAMPO` de `lib/estilos` (como `ui/select.tsx`), que mantiene el rojo también en oscuro y marca el foco; `FOCO_ERROR_CAMPO` es solo el contorno de foco, para quien ya pinta su rojo en todos los estados.
  - **Más de un control dentro de un `Campo`:** solo el que tiene el `id` de la etiqueta (`htmlFor`) se enlaza; los demás (un botón, un segundo input con otro `id`) quedan intactos. Si el hijo es un `div`/fragmento con el control dentro, funciona igual (es contexto, no `cloneElement`). Para dos controles con su propio mensaje, usa un `Campo` por control.
  - **Controles sin un único elemento al que apuntar:** `Deslizador`, `GrupoOpciones` y `EntradaRangoFechas` se nombran además por `aria-labelledby` con la etiqueta del `Campo` (`<id>-etiqueta`): el grupo, o el deslizador cuando no tiene `etiqueta` propia (su manija; en un rango, el grupo y cada manija seguida de «mínimo»/«máximo»). `EntradaRangoFechas` pasa el error o la ayuda a las dos fechas. `ZonaArchivos` con un archivo elegido ya no tiene `<input>`: el `id` pasa a la caja (un grupo nombrado por la etiqueta) y el mensaje se lee en el botón de quitar. Las dos fechas de `EntradaRangoFechas` se distinguen con `etiquetaDesde`/`etiquetaHasta` («Fecha de inicio», «Fecha de fin»).
  - **No se enlazan:** `Calendario` (no es un campo: es la rejilla de `EntradaFecha`, que sí se enlaza), `GrupoCasillas` (ya tiene sus propios `error` y `ayuda`), `GrupoCampos` y `GrupoEntrada` (contenedores: se enlaza el control de dentro) y `ChipQuitable` (no es un control de formulario).
- **Error en controles de selección:** `Casilla` y radio marcan el error con el borde; el anillo rojo solo lo lleva el `Interruptor`, que no tiene borde.
- **Etiqueta** (`ETIQUETA_CAMPO`, y `ui/Label`): `text-etiqueta font-medium` (13 px hasta 0.5.2). **Ayuda** (`AYUDA_CAMPO`): `text-etiqueta text-muted-foreground` (mono solo si muestra un dato técnico). Error: `text-sm text-destructive` bajo el campo.
- **Dato de solo lectura** (`Dato` en `/empresa`): etiqueta en tipo oración (`ETIQUETA_DATO`) + caja `h-control rounded-lg border bg-muted px-3 font-mono text-control`; si el dato no existe todavía, caja con `—` y `cursor-not-allowed` + `title` explicando.
- **Select** (`ui/select.tsx`, base-ui): disparador `h-control rounded-lg border-border bg-card text-control font-medium shadow-xs` (todos los `size` miden `h-control`; `size="campo"` solo agrega el padding de `CAMPO`) con `ChevronDown`; popup alineado al disparador, ítems con check.
- **Selector de filas** (`ui/selector-por-pagina.tsx`): grupo `h-control rounded-lg border bg-card p-0.5` con `10 · 20 · 50`, activo `bg-foreground text-background`. `etiqueta` (nombre del grupo) y `textoFilas` (el rótulo «Filas») lo traducen.
- **Tablas en móvil y listados densos (`TablaDatos` / `TablaListado`, 0.7.0):** todo opcional; sin estas props la tabla es la de siempre.
  - `tarjetaMovil={(fila) => nodo}`: bajo `md` (≤ 767 px) cada fila es una tarjeta (`<li>` de un `<ul role="list" aria-label={titulo}>`) en vez de la tabla; desde `md` se ve la tabla (semántica de tabla). Búsqueda, orden, paginación y `seleccion` (casilla en la tarjeta) siguen valiendo, y el vacío se muestra también en la lista. Con `onFila` la tarjeta es un `<button>`; si lo que dibujas tiene botones o enlaces, pon `tarjetaMovilInteractiva` para que sea un `<div>` y ponle tú el enlace principal (no se anida un botón en otro). `TablaListado` pasa su `titulo` como nombre de la lista; en `TablaDatos` suelto pasa `titulo`.
  - `anchoMinimo="48rem"`: `min-width` de la tabla; por debajo hace scroll horizontal dentro de la tarjeta (el contenedor ya es `overflow-x-auto`).
  - `pie={{ [idColumna]: nodo }}`: fila de totales en un `<tfoot>` sobre las columnas que se muestran (una columna oculta no deja su total); `pieEtiqueta` es el rótulo («Total»): primera celda del pie y título del resumen. En móvil el resumen es un `role="group"` (`dl`) **fuera** de la `<ul>`, para que el lector de pantalla cuente solo las filas.
  - `filaActiva={clave}`: la fila abierta en un panel o detalle lleva `aria-current="true"` (también la tarjeta), la banda `accent` y el filo de acento a la izquierda; «seleccionada» queda para la casilla de `seleccion`.
  - Selector de columnas de `TablaListado`: una columna `ocultable: false` aparece marcada y bloqueada con «Fijo» (`textos.fijo`) dentro del menú, que solo existe si hay al menos una columna ocultable; «Restablecer» (`textos.restablecer`) devuelve las columnas a `ocultaInicial` y borra lo recordado; `claveAlmacenamiento` recuerda las visibles en `localStorage` (`lib/columnas-visibles`, dentro de `try/catch`: sin almacenamiento o con un valor roto funciona igual, sin recordar). Lo recordado se aplica tras hidratar (`useSyncExternalStore`): no hay desajuste con el servidor, pero la primera pintura usa `ocultaInicial`. Se guardan las columnas **ocultas**: una columna añadida después con `ocultaInicial: true` la ve quien ya tenía algo guardado (cambia la clave para reiniciar). Una clave por listado.
  - No hay selector de densidad de filas: la tabla tiene una sola densidad.
- **Textos traducibles de la tabla:** `PieTabla textos` (`TextosPieTabla`: «Mostrando … de …», Anterior/Siguiente y los del selector de filas; el orden de la frase es fijo), `TablaDatos textos` (`TextosTablaDatos`: los del pie más los de la selección, con `seleccionarFila(id)` y `seleccionados(n)` como funciones por el plural) y `TablaListado textos` (los de su barra, incluido `limpiar`, y los de `TablaDatos`, en un solo objeto). `Buscador etiquetaLimpiar` traduce el nombre accesible de su botón de limpiar (por defecto «Limpiar búsqueda»). Cada nivel pasa los suyos al de abajo. En `ui/pagination` los `aria-label` de `Pagination`, `PaginationPrevious` y `PaginationNext` se sobrescriben pasando `aria-label`; el texto visible de las flechas es `text`, y `PaginationEllipsis etiqueta` es lo que oye el lector en el «…» («Más páginas» por defecto). `deshabilitado` en `PaginationLink`, `PaginationPrevious` y `PaginationNext` (p. ej. «Anterior» en la primera página) quita `href` y `onClick`, lo saca del orden de tabulación, lo atenúa y lo anuncia deshabilitado; un `aria-disabled` puesto a mano no impide navegar con Enter. `StepperNumerico` traduce sus botones con `etiquetaDisminuir`/`etiquetaAumentar`.
- **Pie de tabla (`PieTabla`)**: `opciones?: readonly number[]` son los tamaños de página del selector (por defecto 10, 20 y 50; p. ej. `[5, 10, 25, 50]`); el `porPagina` actual aparece siempre marcado y, si no está en la lista, se inserta ordenado (`opcionesPorPagina(opciones, actual)` en `lib/paginacion`; solo enteros > 0, sin repetir). `onPorPagina` es opcional: sin él no hay selector de filas (ni su separador), porque el tamaño lo fija quien usa el pie. Las páginas van en una `<nav aria-label>` (`textos.paginacion`, «Paginación» por defecto). `extremos` suma los botones «Primera página» y «Última página» (`textos.primera`, `textos.ultima`; iconos `CaretDoubleLeft/Right` con `PESO_ICONO_FUNCIONAL`; deshabilitados en el primer/último extremo y, con `hrefPagina`, enlaces). `SelectorPorPagina` acepta `opciones` igual y `porPaginaValido(valor, opciones)` normaliza el tamaño leído de la URL contra ellas. Bajo `sm` los números se sustituyen por «3 / 24» (`aria-hidden`, más «Página 3 de 24» solo para lector de pantalla en una región `aria-live="polite"`; `textos.paginaDeTotal`, opcional, lo traduce) y la fila hace wrap, para que nada quede recortado dentro de una tarjeta (`overflow-hidden`) a 360 px; Anterior/Siguiente/extremos sin destino usan `aria-disabled` (siguen en el orden de tabulación: el foco no cae al `<body>` en el límite) y no navegan. `Chip tono="acento" solido` usa en oscuro el acento pleno (`dark:bg-acento dark:text-acento-texto`), porque `bg-acento-superficie` coincide allí con el tinte del chip tenue. `TextosPieTabla` gana `paginacion`, `primera` y `ultima`.
- **Separador de páginas (`PieTabla`):** el «…» es decorativo (`aria-hidden`) y el lector de pantalla oye «Más páginas» (`textos.masPaginas`, también en los `textos` de `TablaDatos` y `TablaListado`). Bajo `sm` no hay números ni separador: se anuncia «Página N de M».
- La validación y los mensajes de error son de la app, no del kit: el kit no depende de zod ni de react-hook-form. En el portal se usan los dos, con los mensajes en `lib/messages.ts` (`mensajeError(codigo)`); el `Campo` del kit solo muestra el `error` que recibe.
- **Archivo (.p12/.pfx)** en `/empresa`: input de archivo + clave, feedback con vigencia del certificado (pill verde/ámbar/rojo según días restantes).

---

## 11. Tarjetas y secciones

- **Tarjeta** (`TARJETA`): `rounded-xl` (18 px) `bg-card`, sin borde ni sombra en reposo en claro (`--borde-tarjeta` transparente): la separa el lienzo gris. En oscuro lleva borde `color-mix(fg 7 %)`, brillo interior arriba (`--brillo-tarjeta`) y un degradado de +2.5 % blanco en los primeros 120 px. `TARJETA_ELEVABLE` (métricas) sube 2 px y toma `--sombra-elevada` al pasar el mouse; con «reducir movimiento» solo cambia la sombra. Mientras está elevada, un `::before` transparente detrás del contenido cubre la huella que tenía en reposo. Así la zona sensible no se mueve con la tarjeta, y con el cursor en el borde inferior no vibra (#319; lo fija `scripts/tests/tarjeta-elevable.test.mjs`). La banda se calcula con el mismo valor que la elevación, así que acompaña al tamaño de letra del navegador. Una tarjeta elevable no lleva `overflow-hidden`, porque recorta la banda y la vibración vuelve; si hay que recortar el contenido, se recorta en un hijo.
- **Cabecera de sección**: `flex items-center gap-2.5 px-4 py-3 border-b border-border/60` → icono Phosphor 16 px sin caja ni fondo, en `muted-foreground` o el color de su tono + título `text-titulo` + subtítulo `text-etiqueta`; a la derecha, chips/contadores (`rounded-md bg-secondary px-2 py-0.5 font-mono text-etiqueta`). `CabeceraSeccion` pinta el título como `h2`; en una sección anidada se baja con `nivel={3}` o `nivel={4}`.
- **Cabecera de página** (`patrones/cabecera-pagina`): «volver» opcional (`EnlaceVolver`), título `text-titulo-pagina`, descripción y acciones. El título es un `h1`; dentro de una página que ya tiene el suyo se baja con `nivel` (de 1 a 6), sin cambiar de aspecto.
- **Pie de tarjeta**: `border-t border-border/60 bg-muted/60 px-4 py-2 text-etiqueta text-muted-foreground`, con iconos 12 px (`Lock`, `KeyRound`).
- **Fila de métricas** (cabecera de cada página): `FilaMetricas` es una grilla de tarjetas separadas (`gap-3`; 1 columna en móvil, 2 en tablet y `columnas`, por defecto 4, en `lg`); cada `Metrica` es su propia tarjeta con la anatomía de «Tarjetas de métrica» (§20).
- **Tarjeta destacada** (`patrones/tarjeta-destacada.tsx`): panel de color plano `rounded-xl p-6`, sin borde ni sombra, para destacar un bloque (bienvenida, función nueva, plan, siguiente paso). Tonos `neutro | info | ok | aviso | invertido` con los tokens de siempre; el título y la descripción llevan el color del tono, sin opacidad, así el contraste calculado vale para ambos. No es un aviso (no anuncia nada al lector de pantalla): para eso, `Alerta`.
- **Tarjeta deshabilitada / próximamente**: `opacity-60`/`70`, `cursor-not-allowed`, chip `Próximamente` (`text-etiqueta`) y `title`.

---

## 12. Tablas (`ui/table.tsx` + patrón de página)

Todas las listas (comprobantes, series, API keys) siguen el mismo esqueleto:

1. **Barra de filtros** (`flex flex-wrap items-center justify-between gap-3`): a la izquierda pestañas segmentadas (`SEGMENTADO` + `SEGMENTO`: fila de 34 px, caja `min-h-control p-[3px]` con segmentos `h-7`, ver §4, activo `bg-card shadow-sm` por `data-active` o `aria-current="page"`) o cabecera con icono; a la derecha `Select`s de filtro (`CONTROL_FILTRO`: `h-control rounded-lg border bg-card text-control font-medium shadow-xs`), filtros aún no soportados como botones deshabilitados, y botón **refrescar** (`size-control`, icono gira mientras `useTransition` está pendiente) — los controles a `h-control`; la fila segmentada mide 34 px y la barra la centra con `items-center` junto a ellos.
2. **Contenedor** (`CONTENEDOR_TABLA`): tarjeta `rounded-xl bg-card` sin borde; `opacity-60` mientras refresca.
3. **Cabecera** (`CABECERA_TABLA`): sin fondo, celdas con `ROTULO` (`text-etiqueta` 600 en mayúsculas, `tracking-[0.04em]`, `texto-terciario`); primera columna checkbox deshabilitado (selección múltiple próximamente).
4. **Filas**: bandas redondeadas de 12 px sobre `soft` (`secondary`), separadas por 3 px, sin línea separadora; la fila seleccionada toma `accent`. `text-control`; celda principal con dos líneas (valor fuerte + subtítulo `text-etiqueta`, mono si es un dato); identificadores en `ChipCodigo` (`rounded-md px-2 py-0.5 font-mono text-control font-medium bg-accent text-accent-foreground`; inactivos: `bg-secondary text-muted-foreground line-through`); numéricos a la derecha con `tabular-nums`; estado con pill (§13); acciones a la derecha.
5. **Vacío** (`FilaVacia columnas={n} icon={…}`): fila única `py-14 text-center` con icono 24 px y mensaje ("Todavía no tienes… Crea la primera con «…»" / "No hay … con los filtros seleccionados"), **sin** la banda `soft` de las celdas (un mensaje de 14 líneas de alto en banda gris se ve como un bloque suelto). Sin `icon` sirve para «Cargando…».
6. **Pie**: `border-t border-border/60 bg-muted px-4 py-2 text-control` → "Mostrando **x–y** de **N** …" · selector de filas · nota contextual (`hidden xl:inline`) | paginación (`Anterior` / números `size-7` con actual `bg-foreground text-background` / `Siguiente`), con `paginasVisibles()` de `lib/paginacion.ts` (1, 2, …, actual±1, …, últimas 2).

Filtrado/paginación en cliente cuando la API devuelve todo (series, API keys); en servidor con `?pagina=&por_pagina=` y `x-total-count` para comprobantes.

**Prioridad de columnas (tablet y teléfono).** El contenedor de `Table` es un container query (`@container/tabla`): una columna secundaria lleva `visibleDesde="sm" | "md" | "lg" | "xl"` en su `TableHead` y en cada `TableCell`, y se oculta mientras la tabla mida menos de 30, 40, 50 o 60rem. La columna principal (la primera) y la de acciones (la última) no llevan `visibleDesde`: quedan siempre a la vista, y además las celdas redondean sus extremos con `first:`/`last:`, que no saltan una celda oculta. Si el dato oculto hace falta para leer la fila (el estado de un comprobante), `DatoPlegado desde="…"` (con el mismo valor) lo repite dentro de otra celda solo mientras su columna está oculta. Lo que no quepa ni así se desplaza dentro del contenedor, como antes. Como el contenedor tiene `container-type: inline-size`, ya no toma su ancho del contenido de la tabla: va en un bloque con ancho propio (una tarjeta, una columna de grid), no en uno que se ajusta a su contenido (`w-fit`, `inline-block`).

---

## 13. Pills, badges y estados

- **Pill de estado**: `PillEstado` (`patrones/pill-estado.tsx`): `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-etiqueta font-medium whitespace-nowrap`, sin borde: relleno `bg-*` + punto `size-1.5 rounded-full bg-*-solid`.
- **Pill con icono** (`PillEstado icon={…}`): el icono Phosphor reemplaza al punto, en `size-3.5` y `PESO_ICONO`, con el color del texto del tono (`currentColor`, cuyo contraste ya verifica `check:contraste`). Es decorativo (`aria-hidden`): el estado lo dice el texto, así que nunca va una pill solo con icono. Úsala cuando el icono suma (salud de un servicio: ✓ operativo, ⚠ degradado, ✕ caído); en una tabla de estados, el punto. Sin `icon` la pill es la de siempre.

| Tono | Clases | Estados SUNAT / entidades |
|---|---|---|
| Verde | `bg-success text-success-foreground`, punto `bg-success-solid` | `ACEPTADO` ("Aceptado con CDR" si trae CDR), serie/llave **Activa**, credenciales OK |
| Ámbar | `bg-warning text-warning-foreground`, punto `bg-warning-solid` | `ACEPTADO_CON_OBS`, BETA, certificado por vencer |
| Rojo | `bg-destructive-suave text-destructive-texto`, punto `bg-destructive` | `RECHAZADO`, `INVALIDO`, `ERROR_ENVIO`, vencido |
| Neutro | `bg-secondary text-muted-foreground`, punto `bg-muted-foreground/50` | `RECIBIDO`, `FIRMADO`, `ENVIADO`, `PENDIENTE_AGRUPACION`, `ANULADO`, **Inactiva**, **Revocada** |
| Azul (informativo) | `bg-info text-info-foreground`, punto `bg-info-foreground` (`tono="info"`; tokens `--info*`, par y punto en `check:contraste`) | `ENVIADA`, en revisión, nota informativa: lo que ocurrió pero aún no tiene veredicto, distinto del neutro (borrador/inactivo) |

- **Chips informativos**: `Chip`: `rounded-full bg-secondary px-2.5 py-0.5 text-etiqueta font-medium text-muted-foreground` (contadores, "id: 193f4b35", `UBL 2.1`). `tono` (`neutro` por defecto | `ok` | `aviso` | `error` | `info` | `acento`) los colorea con los mismos pares de la pill (`acento`: `bg-accent text-accent-foreground`, la paleta del usuario). `solido` cambia el relleno tenue por uno pleno para una etiqueta que debe destacar: el color del texto del tono pasa a fondo y el tinte a texto (`bg-success-foreground text-success`; `error`: `bg-destructive text-destructive-foreground`; `acento`: `bg-acento-superficie text-acento-superficie-texto`; `neutro`: `bg-foreground text-background`). Todos los pares, en las 20 combinaciones, los verifica `check:contraste`.
- **Tipo de comprobante**: icono Phosphor 19 px sin fondo, en `acento-2-texto`, con el código (`01`, `03`, `07`, `08`) al lado.
- **Etiqueta «Pronto» / «Próximamente»**: `rounded-md bg-secondary px-1.5 py-0.5 text-etiqueta font-medium text-muted-foreground`, en tipo oración.
- **Entorno**: ver §8. **Rol**: texto plano bajo el correo en el menú de usuario.
- `ui/badge.tsx` (cva: `default | secondary | destructive | outline | ghost | link`) es la base; las pills anteriores lo extienden con `gap-1.5 px-2.5 py-1 text-etiqueta`, sin borde.

---

## 14. Patrón "próximamente"

Toda función visible en el diseño de Stitch que el backend aún no soporta se deja **presente pero deshabilitada**, para que el layout ya sea el definitivo:

- `disabled` + `title="<Función>: próximamente"` (y, si aplica, la razón: "requiere filtro por serie en la API").
- Estilo: `text-muted-foreground`, `opacity-60`, `cursor-not-allowed`; nunca ocultar el control.
- Ejemplos: búsqueda global ⌘K, Exportar, monitoreo OSE, pestañas por tipo, filtro por período/serie, selección múltiple, PDF, "Regenerar" llave, webhooks, plan y consumo, emisión manual, catálogo.

---

## 15. Diálogos (`ui/dialog.tsx`, base-ui)

**Un clic fuera no cierra un diálogo** (`Dialog` trae `disablePointerDismissal` por defecto): un clic perdido no debe tirar lo escrito ni lo que se muestra una sola vez. Se cierra con la X, Escape o los botones del pie. Vale para todo lo que se arma sobre `Dialog` (`DialogoConfirmacion`, `Paleta`); los paneles laterales (`Sheet`, `PanelLateral`, `Drawer`) sí se cierran con un clic fuera.

Estructura fija: `DialogContent className="gap-0 p-0"` (radio 22, velo `--overlay` con 2 px de desenfoque, cerrar en botón redondo) →
- **Cabecera** `CabeceraDialogo` (`px-5 pt-5 pb-3`, **sin línea debajo**): icono de 22 px en un círculo de 40 px del `tono` (`neutro` acento suave, `peligro`, `aviso`, `ok`; la única excepción a «icono sin fondo»: es la cara del diálogo) + `DialogTitle` (`text-titulo`) + `DialogDescription` (`text-control`).
- **Cuerpo** `px-5 pb-2` (formularios: `grid gap-4`).
- **Pie** `PieDialogo` (`px-5 pt-3 pb-5`, **sin línea encima**, `justify-end gap-2`, o `justify-between` con un enlace a la izquierda). `DialogoConfirmacion` usa `tono="peligro"` cuando la acción es destructiva.
- **Con `Formulario`** (§10): el formulario es el cuerpo y el pie va **fuera** de él, para que no entre en su rejilla de columnas. El botón de enviar lo nombra con `form`, y así Enter y el botón envían igual:

  ```tsx
  <DialogContent className="gap-0 p-0">
    <CabeceraDialogo icon={PlusIcon} titulo="Nueva serie" />
    <Formulario id="nueva-serie" onSubmit={guardar} className="px-5 pb-2">…campos…</Formulario>
    <PieDialogo>
      <button type="button" className={BOTON_SECUNDARIO}>Cancelar</button>
      <button type="submit" form="nueva-serie" className={BOTON_PRIMARIO}>Guardar</button>
    </PieDialogo>
  </DialogContent>
  ```

  Si los botones no caben en una línea (un móvil de 360 px), el pie los parte en varias, alineados a la derecha.
- **Cerrar**: la X lleva el nombre «Cerrar» para el lector de pantalla; `DialogContent etiquetaCerrar` (y `DialogoConfirmacion etiquetaCerrar`, que lo pasa) lo traduce. `showCloseButton={false}` la quita. Lo mismo en `SheetContent etiquetaCerrar`.

Tres familias:
1. **Formulario** (Nueva serie, Nueva empresa): campos con las recetas de §10; `Cancelar` secundario + primario `h-control`.
2. **Secreto de un solo uso** (Nueva API key): paso 1 explicación + "Generar llave"; paso 2 `code` con `select-all`, botón Copiar (pasa a verde "Copiada") y aviso ámbar (`border-warning-border bg-warning`) "no volverá a mostrarse"; al cerrar `router.refresh()`.
3. **Referencia técnica / ejemplo** (Series, Empresa, API keys, Prueba de emisión): ancho `min(1200px, 100vw - 3rem)`, dos tarjetas (modelo de datos en tabla de campos `campo · tipo · descripción` con icono `KeyRound` ámbar en claves; reglas/formatos en filas `rounded-lg border-border/60 bg-muted/40`), pie con enlace a `/developers` y botón "Entendido".

Confirmaciones irreversibles **no** usan diálogo: se confirman **en línea** dentro de la fila ("¿Revocar de forma permanente? [Sí, revocar] [Cancelar]").

### Aviso responsivo (`patrones/aviso-responsivo`, `patrones/franja-cuenta-regresiva`)

Para un aviso corto que pide una decisión (la sesión está por finalizar, la sesión terminó): **hoja inferior bajo `sm` (640 px)**, a todo el ancho, con las esquinas superiores redondeadas (22 px), el área segura del dispositivo (`env(safe-area-inset-bottom)`) y el botón principal arriba; **diálogo centrado desde `sm`**, como `Dialog`. Es una sola primitiva `Dialog` con clases responsivas: sin hook de `matchMedia` (no hay desajuste de hidratación ni doble montaje), sin `Drawer` ni `Sheet`.

```tsx
<AvisoResponsivo open={abierto} onOpenChange={setAbierto} initialFocus={refPrincipal}>
  <CabeceraAviso icon={HourglassMediumIcon} tono="peligro" titulo={t.titulo} descripcion={t.descripcion} />
  <div className="px-5 pb-2"><FranjaCuentaRegresiva segundos={segundos} etiqueta={t.cierraEn} /></div>
  <PieAviso>
    <button className={BOTON_SECUNDARIO}>{t.cerrarSesion}</button>   {/* secundario primero en el DOM… */}
    <button className={BOTON_PRIMARIO} ref={refPrincipal}>{t.seguir}</button> {/* …el primario queda arriba en móvil */}
  </PieAviso>
</AvisoResponsivo>
```

- **`descartable`** (por defecto `true`): Escape cierra y lo informa por `onOpenChange(false)`; Escape equivale a la acción segura del aviso. Con **`descartable={false}`** no cierra Escape, ni el clic afuera, ni un arrastre, y como no hay botón de cerrar, solo se cierra cuando el consumidor cambia `open` (el diálogo «Tu sesión terminó»). El clic afuera nunca cierra, como en `Dialog`.
- **Sin botón de cerrar** en ningún modo (la acción es siempre un botón del pie) y **sin arrastre**; así no hay texto fijo que traducir.
- **Foco:** `initialFocus` (el mismo tipo que el de `DialogContent`: ref, función, `false`) elige el botón que se enfoca al abrir —en un aviso de decisión, el principal—; el foco queda atrapado mientras está abierto y vuelve al elemento que lo tenía al cerrar (`finalFocus` lo cambia).
- **Accesibilidad:** `CabeceraAviso` usa `DialogTitle` y `DialogDescription`, que base-ui enlaza como `aria-labelledby` y `aria-describedby` del popup. El círculo del icono (`size-12`, tonos de `CabeceraDialogo`) es decorativo.
- **Movimiento:** la hoja entra y sale con `translate-y-full` (`--duracion-media`, `ease-salida`) solo bajo `motion-safe:`; con «reducir movimiento» solo hay fundido de opacidad.
- **`FranjaCuentaRegresiva`** (`segundos`, `etiqueta`, `tono` `peligro` | `aviso`): la etiqueta a la izquierda; a la derecha un reloj y `mm:ss` con `font-mono tabular-nums` (`formatearMmSs`, `lib/formato`: `65 → 01:05`, `6000 → 100:00`, negativo o no finito `00:00`). **No es una región viva** (sin `role`, `aria-live`, `aria-atomic`): un lector de pantalla no repite el tiempo en cada tic; si el plazo importa, dilo una vez en la descripción del aviso. El contraste es el de los pares `destructive-texto/destructive-suave` y `warning-foreground/warning` de `check:contraste`.
- **Textos:** título, descripción, etiqueta de la franja y botones entran por props o `children`.

---

## 16. Código y datos técnicos

- **Barra de endpoint**: `bg-muted border-b px-4 py-2` con chip de método (`rounded-md bg-accent px-1.5 py-0.5 font-mono text-etiqueta font-semibold text-accent-foreground`; el verbo es un literal, se escribe con `toUpperCase()`), URL `font-mono text-control` truncada, pestañas de lenguaje (`cURL · Node.js / TS · Python`, control segmentado `h-control` con segmentos `h-7`) y botón copiar.
- **Bloque de código**: `pre` con `bg-codigo text-codigo-foreground p-4 font-mono text-control leading-relaxed overflow-auto` dentro de una tarjeta `border-border` (siempre casi negro, en ambos temas). Respuestas JSON: `bg-muted/40 text-foreground`.
- **Vista previa XML/CDR** (patrón de la app consumidora, no viene en el kit): pestañas XML/CDR, `formatearXml()`, botón "Descargar XML/ZIP".
- **Hash / UUID**: mono, `truncate` con `title` completo; ids acortados a 8 caracteres en listados.

### Código QR (`patrones/codigo-qr`)
`CodigoQR({ valor, etiqueta, tamano = 192, nivelCorreccion = "M", className })` dibuja el QR de `valor` (p. ej. la URI `otpauth://totp/…` del enrolamiento de 2FA) como un `<svg role="img" aria-label={etiqueta}>` en línea: sin canvas, sin red y sin `"use client"`, así que se pinta igual desde un Server Component. La matriz la calcula [`uqr`](https://github.com/unjs/uqr) (sin dependencias) y sale en un solo `<path>` (una tira por racha de módulos de cada fila) con `shape-rendering="crispEdges"`.
- **Tamaño:** `tamano` es el lado máximo en px, zona de silencio incluida. Cada módulo mide px enteros (sin bordes a medio píxel que confundan al lector), así que el lado real es `floor(tamano / lado) · lado` (`ladoEnPixelesQR`), igual o algo menor que `tamano`: con 192 y una URI `otpauth` de versión 7 (53 módulos con la zona) sale 159 px, 3 px por módulo. Mínimo 1 px por módulo.
- **Capacidad:** si `valor` no cabe en un QR versión 40 lanza `RangeError("Data too long")` (en bytes UTF-8: 2953 con `L`, 2331 con `M`, 1663 con `Q`, 1273 con `H`). Acota `valor` antes de pasarlo; una URI `otpauth` ronda los 110 bytes.
- **El secreto también en texto:** junto al QR de 2FA muestra siempre el secreto (p. ej. con `font-mono` y `BotonCopiar`): lo necesitan quien usa lector de pantalla y quien configura la app en el mismo equipo o en uno que no escanea. El `aria-label` nombra el QR, no lo sustituye.
- **Colores:** fondo `fill-codigo-foreground` y módulos `fill-codigo`, el par de los bloques de código, claro / casi negro **en los dos temas y en todas las paletas** (lo mide `check:contraste`). El orden importa: `--codigo-foreground` (#e4e4e9) es siempre el claro y `--codigo` el oscuro (#16181d en claro, #0b1222 en oscuro, #0e0f11 en grafito, ~#0d0e12 en tintado); si un tema los invirtiera, el QR saldría en negativo. Un lector espera módulos oscuros sobre claro: con `card`/`foreground` el QR se invertiría en oscuro y muchos lectores no lo leen. No lleva colores fijos.
- **Zona de silencio:** los 4 módulos claros que pide la norma van dentro del SVG (`ZONA_SILENCIO_QR`), así que no hace falta padding alrededor ni importa el fondo de la tarjeta.
- **Corrección:** `M` (15 %) por defecto; `Q`/`H` si va a imprimirse o lleva logo encima. Más corrección da más módulos (una URI `otpauth` de ~110 caracteres: versión 7 con `M`, 10 con `H`).
- Helpers puros: `matrizQR(valor, nivel)` (`{ modulos, version, lado }`, zona incluida) y `rutaModulosQR(modulos)`. Lo fija `scripts/tests/codigo-qr.test.mjs` (forma, buscadores, zona de silencio, formato decodificado con su BCH, determinismo, px enteros por módulo, «Data too long» y dos fixtures doradas, una con tildes y ñ, leídas con CoreImage y Vision).

---

## 17. Navegación pública y auth

Esta sección describe pantallas que existen solo en el portal de origen, no en el kit: aquí no hay `auth/`, landing, developers ni onboarding. La cabecera pública plegable está pendiente en #129.

- **AuthShell** (`auth/auth-shell.tsx`): `grid md:grid-cols-2`; panel izquierdo `bg-sidebar text-sidebar-foreground px-12 py-12` con marca, titular `font-heading text-3xl text-balance`, subtítulo al 70 % y pie al 50 %; panel derecho con el formulario (login, registro, recuperar, restablecer) usando las recetas de §10 y `Button default`.
- **Landing** (`/`): hero con la secuencia real de emisión (validar → firmar → SUNAT → CDR) como SVG; header público con logo, Precios, Iniciar sesión / Ir al panel.
- **Developers** (`/developers`): referencia Scalar temada con los tokens (sin marca de Scalar), header propio (Logo → inicio, Precios, Iniciar sesión / Ir al panel; abren en pestaña nueva) y botón "Generar API key de prueba" con sesión.
- **Onboarding** (3 pasos): empresa → certificado → credenciales SOL, mismos componentes que `/empresa`.

---

## 18. Tema, iconografía y formato

- **Tema**: `next-themes` con `class` en `<html>`; opciones Claro / Oscuro / Sistema en el menú de usuario. Componentes que dependen del tema en cliente (`ThemeToggle`) pintan sin selección hasta montar para no romper la hidratación. El tema de quien todavía no eligió es el del sistema; `<Providers temaPorDefecto="light">` (o `"dark"`) lo cambia para toda la app, sin parpadeo (lo aplica el script de next-themes antes de pintar). Lo que la persona elige se guarda y le gana siempre.
- **Diseño**: select «Diseño» en el menú de usuario, justo debajo de Tema (`nav/selector-diseno.tsx`). Es independiente del tema: el diseño va en `<html data-diseno>` y claro/oscuro en la clase `.dark`, así que cada diseño existe en los dos modos. Ver «Diseños» en §20.
- **Apariencia**: «Apariencia…» en el menú de usuario abre `PanelApariencia` (paleta, tono oscuro, tipografía, diseño). Ver «Apariencia» en §20.
- **Iconos**: Phosphor; semánticos en duotono, funcionales en bold, nunca con fondo. Ver «Iconos» en §20.
- **Fechas**: `formatearFecha("2026-09-15") → "15 Set 2026"`; `formatearFechaHora(iso) → "15 Set 2026, 10:32"` en zona Lima (`lib/formato.ts`). Con `locale: "en"`: «Sep 15, 2026» y «Sep 15, 2026, 10:32»; la zona sigue siendo Lima en los dos idiomas. **Montos**: `S/ 2,000.00` / `$ 5.00` (`formatearMonto`). **Correlativos**: 8 dígitos con ceros (`F001-00000126`).
- **Accesibilidad**: todo disparador de menú/diálogo con `aria-label`; controles segmentados como `radiogroup`; `sr-only` para etiquetas de iconos; foco visible con `FOCO` (contorno de `--ring` entero, 3:1 sobre toda superficie; ver §4 «Foco»).

---

## 19. Inventario de componentes

Generado desde `src/` (`npm run docs:build`; la CI lo comprueba): no se edita a mano. Las notas de cada componente están en las secciones de este documento.

<!-- generado:componentes -->
| Carpeta | Módulos |
|---|---|
| `components` | `apariencia`, `apariencia-opciones`, `diseno`, `disenos`, `movimiento`, `providers`, `script-diseno` |
| `components/datos` | `grafico`, `kpi`, `lista-datos`, `nace-quieto`, `tabla-datos`, `tabla-listado`, `timeline`, `trazo-animado` |
| `components/feedback` | `alerta`, `banner`, `estado-vacio`, `progreso`, `skeleton`, `spinner`, `toast`, `tooltip` |
| `components/formularios` | `autocomplete`, `buscador`, `calendario`, `campo`, `campo-codigo`, `campo-contexto`, `casilla`, `chip-quitable`, `combobox`, `contrasena`, `deslizador`, `entrada`, `entrada-decimal`, `entrada-fecha`, `entrada-fecha-hora`, `entrada-hora`, `entrada-mes`, `entrada-monto`, `entrada-rango-fechas`, `grupo-campos`, `grupo-casillas`, `grupo-entrada`, `grupo-entrada-contexto`, `opciones`, `rechazo-decimal`, `select-campo`, `stepper-numerico`, `zona-archivos` |
| `components/nav` | `barra-inferior`, `centro-notificaciones`, `logo`, `menu-usuario`, `mobile-nav`, `panel-apariencia`, `rail`, `selector-apariencia`, `selector-contexto`, `selector-diseno`, `shell`, `sidebar`, `sidebar-nav`, `theme-toggle`, `top-bar` |
| `components/navegacion` | `acordeon`, `colapsable`, `dialogo-confirmacion`, `indice-secciones`, `menu-acciones`, `paleta`, `panel-lateral`, `pasos`, `tabs`, `tabs-ruta` |
| `components/patrones` | `aviso-responsivo`, `bloque-codigo`, `boton-async`, `boton-copiar`, `boton-google`, `burbuja`, `cabecera-dialogo`, `cabecera-pagina`, `cabecera-seccion`, `chip-flotante`, `codigo-qr`, `confirmacion-en-linea`, `franja-cuenta-regresiva`, `metricas`, `metricas-desplazable`, `numero-animado`, `panel-quitable`, `pie-tabla`, `pill-estado`, `tarjeta-destacada`, `tarjeta-enlace`, `texto-escritura` |
| `components/ui` | `avatar`, `badge`, `boton-cerrar`, `boton-dividido`, `button`, `card`, `dialog`, `drawer`, `grupo-acciones`, `grupo-botones`, `hover-card`, `indicador-badge`, `input`, `kbd`, `label`, `menu`, `pagination`, `popover`, `scroll-area`, `select`, `selector-por-pagina`, `separator`, `sheet`, `table`, `toolbar` |
| `lib` | `ajustar-altura`, `calendario`, `charla`, `codigo-verificacion`, `cola-toast`, `columnas-visibles`, `contador-texto`, `decimal`, `escala-grafico`, `escritura`, `estilos`, `exportar`, `foco-confirmacion`, `formato`, `google-identidad`, `grupo-casillas`, `hora`, `iconos`, `movimiento`, `navegacion`, `ordenar`, `paginacion`, `rail`, `seleccion-multiple`, `utils` |
<!-- /generado:componentes -->

## 20. Kit reutilizable

(La tabla de abajo son notas escritas a mano por grupo: el inventario completo y al día es §19, y un PR no tiene que tocar esta tabla.) Todo lo anterior es este mismo repo (`khipu-design-system`), pensado para copiarse a otro proyecto Next.js 15 o 16 + Tailwind v4, sin rutas ni textos de khipu, y ampliado con cuatro grupos que el portal de origen todavía no usa pero que cualquier app necesita. Se instala componente por componente con la CLI (`cli/khipu.mjs list` / `add`, ver README §Usarlo en tu proyecto) en vez de copiar la carpeta entera a mano:

| Grupo | Componentes |
|---|---|
| `feedback/` | `ToastProvider` + `toast` / `useToast()`, `Tooltip`, `Alerta`, `Banner`, `Skeleton*`, `EstadoVacio`, `Spinner`, `ProgresoLineal`, `ProgresoCircular` |
| `formularios/` | `Campo`, `Entrada`, `AreaTexto`, `Formulario`, `Casilla`, `Interruptor`, `GrupoOpciones`, `SelectCampo`, `Combobox`, `Autocomplete`, `Contrasena`, `Deslizador`, `EntradaFecha`, `EntradaRangoFechas`, `EntradaMonto`, `EntradaDecimal`, `ZonaArchivos`, `Buscador`, `StepperNumerico` |
| `navegacion/` | `Tabs`, `Pasos` + `TarjetaPaso`, `PanelLateral`, `Acordeon`, `Colapsable`, `MenuAcciones` (⋯; una acción deshabilitada explica el porqué con `ayuda`, texto visible bajo el ítem: un `title` no llega a un ítem deshabilitado —sin puntero— ni al móvil), `DialogoConfirmacion`, `Paleta` (⌘K), `TabsRuta` (pestañas que son rutas: enlaces con `aria-current`, ver §8b) |
| `datos/` | `TablaDatos<T>`, `TablaListado<T>` (buscador, columnas visibles recordadas, CSV e impresión; tarjetas en móvil, `anchoMinimo`, `pie`, `filaActiva`), `Timeline`, `ListaDatos`, `Kpi` + `Sparkline`, `GraficoBarras`, `GraficoLineas` |

Los gráficos usan `--chart-1..5` (ver «Gráficos» más abajo); en oscuro los pasos semánticos son `#27a070 #bf8a26 #dc4a68 #3a88c6`, validados para daltonismo y contraste, y `--chart-1` es el `acento-2` de la paleta.

`components/ui` sumó `Avatar` + `AvatarGroup` (sobre `base-ui/avatar`; `rounded-full`, ver §4) y `Popover` + `PopoverHeader` (sobre `base-ui/popover`, misma familia visual que `SelectContent` — úsalo para contenido rico que no cabe en un `Tooltip`, como filtros avanzados o una ficha de usuario).

Quinto lote: `Separator` (sobre `base-ui/separator`; en vertical necesita una altura explícita en `className`, no tiene tamaño propio en ese eje — reemplaza el `<div className="h-4 w-px bg-border">` que se armaba a mano en `TopBar`), `Kbd` (extraído del mismo patrón ad hoc que ya usaban `TopBar` y `Paleta`), `GrupoBotones` (sobre `base-ui/toggle-group` + `toggle`; la versión con teclado — flechas entre opciones — del control segmentado que hoy se repite a mano en `SelectorPorPagina`, `ThemeToggle` y `Tabs estilo="segmentado"`; úsalo controlado para que no se pueda "apagar" la única opción activa) y `Contrasena` (en `formularios/`: mostrar/ocultar + medidor de fuerza opcional sobre `base-ui/meter`, heurística de longitud/variedad de caracteres — no reemplaza validación real de backend).

`formularios/` sumó también `StepperNumerico` (campo de texto con rol `spinbutton` y botones −/+; acepta `,` o `.` como decimal con las reglas de `EntradaDecimal`, conserva hasta `decimales` decimales —10 por defecto; `decimales={0}` para conteos enteros— y muestra el valor completo sin separador de miles; ↑/↓ (Mayús ×10, Alt ÷10), Inicio/Fin y el foco que vuelve al campo tras ±; `paso="any"` se conserva y vale 1 en las flechas), `EntradaDecimal` (ver abajo) y `EntradaRangoFechas` (dos `EntradaFecha` con atajos Hoy/7 días/30 días/Este mes).

**`EntradaDecimal`** (`formularios/`, texto crudo + `lib/decimal`): número tecleado (cantidades, descuentos, pesos, %). Props: `id`, `valor: number | null`, `onCambio`, `min?`, `max?`, `decimales?` (2; `0` = entero, teclado numérico y truncado), `sufijo?`, `alinear?` (`"derecha"` por defecto), `sufijo` enlazado por `aria-describedby`; si lo tecleado supera `max`, el texto se reescribe con el tope; con el foco puesto, un `valor` que sea solo la normalización de lo escrito (`v ?? 0`) no pisa el texto, `disabled?`, `invalido?`, `aria-label?`. Comportamiento: guarda lo escrito mientras tiene el foco («12,», «1.», vacío), llama a `onCambio` en cada cambio con el número (`null` si está vacío) acotado a `max` y redondeado a `decimales`, y al salir normaliza el texto y acota a `min`; si `valor` cambia desde fuera lo refleja. **Separadores (es-PE):** `,` y `.` valen como decimal. Un separador suelto es el decimal («12,5» = «12.5» = 12.5; «0,125»; «12,50»), salvo que sea una coma seguida de exactamente 3 dígitos, con parte entera de 1–3 dígitos que no empieza por 0, y `decimales < 3`: entonces es de miles («1,234» = 1234; «2,500» = 2500; un punto suelto sigue siendo decimal, «1.250» = 1.25, salvo en un campo entero (`decimales={0}`), donde también es de miles: «1.500» = 1500, «12.000» = 12000, «1.500.000» = 1500000, mientras que «1.5» o «0.500» siguen leyéndose como decimales y luego se truncan a 1 y 0; con `decimales >= 3`, «1,234» = 1.234); con los dos a la vez, el último es el decimal y el otro agrupa miles («1.234,56» y «1,234.56» = 1234.56); un mismo separador repetido solo agrupa miles («1.234.567»). No hay agrupación visible al teclear ni al salir (se muestra `1234.5`); para un importe con moneda y miles usa `EntradaMonto`. **`EntradaDecimal` y `EntradaMonto` no adivinan ni redondean** (ver abajo); `StepperNumerico` conserva la lectura anterior (#141). **`EntradaMonto`** conserva `decimales` (2 por defecto; `decimales={10}` para un precio unitario, que SUNAT admite con hasta 10) y muestra sin foco al menos `decimalesMinimos` (2) decimales sin cortar los demás (118 → «118.00», 100.123456 → «100.123456»); con foco, el mismo número con los mismos ceros y sin separador de miles. **Nunca adivina, redondea ni borra el signo** (`analizarDecimal` de `lib/decimal`, la misma regla que `EntradaDecimal`, que no tiene el aviso de negativo porque sigue quitando el signo si `min` no lo admite: el signo de `EntradaDecimal` y de `StepperNumerico` va en #141): un texto que admite dos lecturas o ninguna, o que no cabe en `decimales`, o un negativo sin `permitirNegativo`, deja el campo **inválido** y `onCambio` recibe `null` **en el acto**; el texto tecleado se queda a la vista (también al salir) para corregirlo. El aviso propio (`role="alert"`, id `<id>-aviso`, sumado a `aria-describedby`), el borde rojo y `aria-invalid` llegan **al salir del campo o con Enter**, no en cada tecla (`1.234,56` pasa por `1.234` mientras se teclea), y se actualizan al editar. El estado inválido propio se combina con `invalido` y con el error del `Campo`. **El rechazo no se borra porque el padre devuelva otro valor:** un padre que guarda `v ?? 0` o que ignora el `null` lo mantiene; solo lo borra un número distinto puesto desde fuera (con un rechazo a la vista el padre no puede poner `null`, `0` ni el valor previo desde fuera —no se distinguen de su propia respuesta—: para eso remonta el campo con `key`). Para no ver dos avisos dentro de un `Campo` con `error`: `mostrarAviso={false}` (sin mensaje propio ni id en `aria-describedby`; sigue el borde rojo) y `onInvalido={(motivo) => …}` entrega `"ambiguo" | "decimales" | "negativo" | null` para que la app lo ponga en el `error` de su `Campo`; se llama **solo cuando cambia lo que se ve** —al hacerse visible el aviso (salir o Enter), al cambiar su motivo mientras es visible y con `null` al desaparecer (texto corregido o valor puesto desde fuera)—, nunca por tecla. Mientras haya rechazo el `<input>` lleva `setCustomValidity` con el aviso: la validación nativa de un `<form>` bloquea el envío, también con Enter (salvo con `<form noValidate>`: ahí usa `onInvalido` para no enviar). `onInvalido` emite también `null` si el campo se desmonta con un motivo visible, para que un botón bloqueado por él no se quede así. El estado compartido vive en `formularios/rechazo-decimal` (interno, ADR 0001): llega con la CLI porque lo importan estos dos campos, pero a diferencia de `campo-contexto` no es API para controles propios. Reglas con `decimales` 2 (con 3 o más, la coma es decimal: `7,899` = 7.899):

| Texto | Resultado |
|---|---|
| `12,5`, `12.5`, `1,5`, `0,125` (con ≥3 decimales), `7,899` (con ≥3), `1.234,56`, `1,234.56`, `1,234,567`, `1.234.567` | el número, sin aviso |
| `1,234`, `2,500` (con menos de 3 decimales), `1.234` con `decimales={0}` | `textos.ambiguo`, `null` |
| `1,5,5`, `1,23,4`, `1,234,56` (separador repetido sin grupos de 3) | `textos.ambiguo`, `null` |
| `1.234`, `1.250`, `0,125` (con 2 decimales), `1,5` con `decimales={0}` | `textos.decimales`, `null`, sin redondear |
| `-50`, `-0`, `-` sin `permitirNegativo` (solo `EntradaMonto`) | `textos.negativo`, `null` |
| `-50`, `-0` con `permitirNegativo` | -50 y 0; `-` solo es `null` mientras se teclea |

`textos` (`ambiguo`, `decimales`, `negativo`, parciales sobre el castellano) traduce los avisos; el de ambiguo propone «1234» o «1.234,50». La altura `h-7` del selector de moneda se mantiene (§ de alturas).

`datos/TablaDatos<T>` ya no tiene la selección múltiple "próximamente" que describe §12 para el portal de origen: acepta una prop `seleccion` (`{ seleccionados, onCambio, acciones }`) que activa la columna de checkboxes, el estado indeterminado de "seleccionar todo" (solo la página visible) y una barra de acciones masivas sobre la tabla. Nótese además que `ListaDatos` **es** el patrón "lista de definición" (`dt`/`dd` etiqueta/valor) — no hace falta un componente aparte para eso. `ListaDatos` se reparte según **su contenedor** (container queries), no según la ventana: cada fila va en línea desde 24rem de ancho (con `columnas={2}`, desde 42rem) y apilada por debajo; las dos columnas salen cuando cada una tiene 16rem (34rem en total). Un valor largo sin espacios se parte. Como su ancho ya no depende del contenido, en un padre que se ajusta a él (`w-fit`, `items-start` o `justify-items-start`, un hijo de fila flex sin `flex-1`, una celda de tabla, una pista de grid `auto`, un popover `absolute`, un tooltip) mide 16rem y va apilada. Para otro ancho: en `items-start` o `justify-items-start` basta `w-full` en la lista; en una fila flex, `w-full` o `flex-1`; siempre que la lista sea hijo directo (con un envoltorio en medio se queda en 16rem). En `w-fit`, una celda, una pista `auto` o un popover no basta: dale ancho al padre o uno fijo a la lista.

Sexto lote: `HoverCard` (sobre `base-ui/preview-card`; su disparador es un `<a>` por defecto — pensado para previsualizar un enlace —, pero con `render` toma la forma de lo que le pases, igual que `Tooltip`; solo con hover/foco, sin clic, para fichas de vista previa que no necesitan la acción inmediata de un `Popover`), `ScrollArea` (sobre `base-ui/scroll-area`; scrollbar propio del kit en vez del nativo, `alto` obligatorio), `Deslizador` (en `formularios/`, sobre `base-ui/slider`; un valor o un rango de dos manijas con `valor` como tupla) y `Banner` (en `feedback/`; aviso de ancho completo para el `Shell`, sobre `TopBar` y no dentro de `main` — a diferencia de `Alerta`, que es una banda con esquinas dentro de una página).

Séptimo lote: `Autocomplete` (en `formularios/`, sobre `base-ui/autocomplete`; a diferencia de `Combobox`, no fuerza a elegir un valor de la lista — `value`/`onValueChange` son el texto libre, y clic en una sugerencia solo lo rellena), `Toolbar` (sobre `base-ui/toolbar`; barra de controles agrupados con foco por flechas entre ellos — contenedor `h-control`/`p-0.5` con botones internos `size-7`, el mismo patrón de `GrupoBotones`; `Tabs estilo="segmentado"` es la fila de 34 px, `p-[3px]`, ver §4) y `Drawer` (sobre `base-ui/drawer`; hoja inferior para móvil con arrastre nativo para cerrar, a diferencia de `Sheet` que solo anima entrada/salida sin gesto de arrastre).

Octavo lote (estilo Notion de Refero): `TarjetaDestacada` (en `patrones/`; panel de color plano de cinco tonos, a diferencia de `Alerta` es contenido estático y no un aviso; a diferencia de `Card` trae tono y estructura fija de icono, título, descripción y acción), la variante `suave` de `Button` (relleno `accent`; entre `ghost`/`outline` y `default`) y el mecanismo de **diseños** descrito abajo.

### Diseños

Un diseño es un conjunto de tokens que cambia el aspecto de toda la interfaz sin tocar los componentes. Se elige en el menú de usuario, bajo Tema, y se guarda en `localStorage` (`khipu-diseno`).

| Pieza | Qué hace |
|---|---|
| `components/disenos.ts` | La lista `DISENOS` (`valor` + `etiqueta`), `DISENO_POR_DEFECTO` (`"khipu"`) y la clave de localStorage |
| `components/diseno.tsx` | `DisenoProvider` (guarda el diseño y lo pone en `<html data-diseno>`) y `useDiseno()` (sin proveedor devuelve una lista vacía y no falla) |
| `components/script-diseno.tsx` | `ScriptDiseno`, script en línea para el `<head>` del layout raíz: aplica el diseño guardado antes del primer pintado, sin parpadeo |
| `components/nav/selector-diseno.tsx` | `SelectorDiseno`: un `Select` de `h-control`; no pinta nada con un solo diseño o sin proveedor |
| `MenuUsuario` | Muestra el selector bajo Tema; `mostrarDiseno={false}` lo oculta |

Para adoptarlo en una app: envuelve con `DisenoProvider` (dentro de `ThemeProvider`) y pon `<ScriptDiseno />` dentro de `<head>` en `app/layout.tsx`. Sin eso, `MenuUsuario` se ve exactamente como antes.

**Agregar un diseño:** (1) un bloque en `src/styles/tokens.css` que sobrescriba solo los tokens que cambian; (2) su entrada en `DISENOS`; (3) el contraste de cada par de texto afectado, calculado y no estimado.

```css
html[data-diseno="nuevo"]:not(.dark) { --background: #f6f5f4; --primary: #0075de; /* … */ }
html[data-diseno="nuevo"].dark { --background: #191817; --primary: #62aef0; /* … */ }
```

El selector lleva `:not(.dark)` (o `.dark` para un bloque oscuro) a propósito: sin eso, los valores claros del diseño le ganarían por especificidad al modo oscuro. El diseño base `khipu` no tiene bloque: son los tokens de `:root` y `.dark`.

**Diseños disponibles:**

| Valor | Origen | Cambia (claro) | Oscuro |
|---|---|---|---|
| `khipu` | Diseño base | — | — |

Hoy `khipu` es el único (`papel` se quitó en 0.5.4), así que el panel «Apariencia» no muestra la sección «Diseño». La maquinaria queda para sumar uno.


### Movimiento

El movimiento confirma una acción, muestra un cambio de estado o introduce contenido; nunca decora. Tiene dos capas que comparten valores: CSS para lo que debe funcionar en Server Components y en los primitivos de base-ui, y [Motion](https://motion.dev) para lo que CSS no hace bien (layout, trazos, contadores, entradas y salidas de React).

| Valor | CSS (`src/styles/`) | Motion (`lib/movimiento.ts`) |
|---|---|---|
| Curva | `ease-salida` = `cubic-bezier(0.16, 1, 0.3, 1)` | `CURVA_SALIDA` |
| Duraciones | `duration-(--duracion-rapida)` 120 ms · `media` 200 ms · `lenta` 320 ms | `DURACION.rapida/media/lenta` (+ `trazo` 0.6 s, `contador` 0.8 s) |
| Resortes | — | `RESORTE` (indicadores) y `RESORTE_SUAVE` (valores), ambos con ζ ≥ 1: sin rebote |

**CSS:** `PRESION` (al pulsar, `scale-[0.98]`), `ENTRADA` + `pasoEntrada(i)` (fundido + 8 px, 240 ms, 40 ms por posición), `ANIMACION_POPUP` y las transiciones de diálogo, sheet, drawer, popover, menú, select, combobox, hover-card, tooltip, acordeón, colapsable y toasts. El indicador de `Tabs` lo posiciona base-ui (`Tabs.Indicator`, variables `--active-tab-*`) y lo desliza una transición CSS.

**Motion** (`ProveedorMovimiento`, ya incluido en `Providers`, aporta `layoutId` y «reducir movimiento». Cada componente animado se envuelve además en `MovimientoLocal`, que carga las animaciones básicas: sin él, un `m.*` fuera de un `LazyMotion` se quedaría congelado en su estado inicial, con gráficos en blanco o una barra masiva que no aparece):

| Componente | Efecto |
|---|---|
| `SidebarNav` | El fondo del ítem activo se desliza (`layoutId`); un grupo colapsable anima su altura (`grid-template-rows`, solo `motion-safe:`) y gira su caret |
| `TablaDatos` | La barra de acciones masivas entra y sale |
| `NumeroAnimado` | Cuenta desde 0 al montarse y, al cambiar `valor`, desde el número mostrado; con «reducir movimiento», salta al valor. Úsalo como hijo de `Metrica` o `valor` de `Kpi` |
| `TextoEscritura` | Escribe y borra palabras en bucle dentro de una frase (ver abajo); con «reducir movimiento» queda la última, quieta |
| `Sparkline`, `GraficoLineas` (`TrazoAnimado`) | La línea se dibuja; el área tenue aparece con un fundido; la serie `discontinua` se pinta ya completa |
| `GraficoDona` | Los sectores aparecen escalonados con un fundido (opacidad) |
| `GraficoBarras` | Las barras crecen desde la base, escalonadas |
| `ProgresoCircular` | El anillo avanza con resorte |
| `ConfirmacionEnLinea`, `BotonCopiar` | Cambio animado de acción a confirmación; el icono gira a un check |
| `BurbujaCharla` | Piensa (puntos), escribe la frase letra a letra y la deja quieta; da `vueltas` vueltas (una) y se detiene, y solo corre mientras se ve (ver abajo); con «reducir movimiento» queda la primera, quieta |
| `ChipFlotante` | Sube y baja despacio (`FLOTACION`); late una vez con cada `pulso`; con «reducir movimiento» queda quieto |

**Reglas:**
- Solo valores de la tabla de arriba; nunca duraciones ni curvas sueltas: en CSS, `duration-(--duracion-*)` y `ease-salida`.
- Los componentes importan `m` (no `motion`) de `motion/react`: `LazyMotion strict` falla en desarrollo si se cuela un `motion.*`.
- Con «reducir movimiento» nada se desplaza, escala ni se dibuja: `MotionConfig reducedMotion="user"` anula transformaciones y layout, los efectos que no lo son (trazos, contador, altura, anillo) consultan `useReducedMotion()`, y el CSS va bajo `motion-safe:`/`motion-reduce:`. Las transiciones de los primitivos de base-ui (diálogo, sheet, drawer, popover, menú, select, tooltip, toast, acordeón, indicador de `Tabs`) las acorta a 1 ms la regla `@media (prefers-reduced-motion: reduce)` de `src/styles/theme.css`; los spinners y el progreso indeterminado siguen girando porque indican carga. Solo quedan fundidos de opacidad.
- **`toast` imperativo** (`feedback/toast`): `toast.ok | aviso | error | info(titulo, descripcion?, { etiqueta, onClick }?)`, `toast.promise(p, { cargando, ok, error })` y `toast.cerrar(id?)` se llaman desde cualquier parte (manejadores, renderizadores de columna, funciones sueltas), sin hooks; `useToast()` devuelve ese mismo objeto. Va sobre un almacén del módulo al que se suscribe `ToastProvider` (una vez por app). **Antes de que el proveedor se monte** en el navegador las llamadas se guardan en una cola (máximo 5, se descartan las más antiguas) y salen en orden al montarse. **Durante el SSR de un componente cliente no hacen nada** (ni lanzan ni muestran): el módulo se comparte entre peticiones y encolar allí filtraría un aviso a otro usuario; llámalo desde un manejador o un efecto, no durante el render. **Es código de cliente: desde un Server Component o una server action no se puede llamar** (`toast.ok is not a function`). Un solo `ToastProvider` por app: con dos, cada aviso sale dos veces (en desarrollo se avisa en consola). `toast.promise` pinta un spinner mientras carga. Se ven como máximo 3: abajo a la derecha desde `md` y centrados bajo `md`, siempre sobre `--khipu-reserva-inferior` (por encima de `BarraInferior`). Accesibilidad: `error` es `priority: "high"` (región `role="alert"`, `assertive`), el resto `polite`. La zona de avisos se llama «Avisos» (`ToastProvider etiqueta`, para traducirlo); F6 lleva el foco a ella y se ve con el contorno del kit.
- Toasts: siguen con la transición CSS de base-ui; `AnimatePresence` competiría con su cierre por tiempo y por gesto.

### Texto con escritura (`patrones/texto-escritura`)
`TextoEscritura({ palabras, tiempos?, className? })` escribe y borra `palabras` una tras otra, en bucle, como alguien tecleando, dentro de una frase: `Prepara tu ascenso de <TextoEscritura palabras={["oficial", "técnico", "suboficial"]} />`.
- **La última palabra es la que queda fija:** es lo que ve quien no ejecuta JavaScript o prefiere «reducir movimiento» (completa y sin cursor), lo que renderiza el servidor (la hidratación no cambia nada) y con lo que arranca la animación. Ponla al final.
- **Cadencia (`ESCRITURA` en `lib/movimiento.ts`):** 90 ms por letra escrita, 50 ms por letra borrada, 1,2 s de pausa con cada palabra completa y 2,5 s con la última. Es ritmo de contenido, no una transición: no sale de `DURACION`. `tiempos` cambia la que haga falta (`{ teclear, borrar, pausa, pausaFinal }` en ms); cambiarlo en vivo sigue desde la palabra visible, no vuelve al principio.
- **Sin saltos:** reserva el ancho de la palabra más ancha (cada palabra, invisible y apilada en la misma celda de una cuadrícula; el texto va en un atributo `data-texto`, no en el DOM, así que no se duplica para quien lee el HTML). `className` va en esa caja: ponle ahí el fondo y el color de resaltado (`bg-acento-superficie text-acento-superficie-texto rounded-xl px-2`). Se corta por letras (`Array.from`), no por unidades UTF-16.
- **Cursor:** `bg-current` (hereda el color del texto) y `animate-caret-blink` de `tw-animate-css`, que ya importa `globals.css`. Solo existe tras hidratar y sin «reducir movimiento».
- **Accesibilidad:** el componente es decorativo (`aria-hidden`); el lector de pantalla no debe oír letras sueltas. Quien lo usa da la frase completa y estable aparte y oculta al lector la frase visible: `<h1><span aria-hidden>Prepara tu ascenso de <TextoEscritura … /></span><span className="sr-only">Prepara tu ascenso de oficial, técnico o suboficial</span></h1>`. El texto accesible y las palabras van traducidos por quien lo usa.
- `palabras` puede ser un literal nuevo en cada render: la animación solo se reinicia si cambia su contenido (p. ej. al cambiar de idioma). Con una sola palabra no anima.
- Helpers puros: `estadoInicialEscritura`, `siguienteEscritura`, `esperaEscritura`, `textoEscritura` (`lib/escritura.ts`), y el motor `crearEscritor(palabras, alCambiar)`, que guarda la posición entre arranques (`iniciar(tiempos)` devuelve con qué detenerlo). Lo fija `scripts/tests/texto-escritura.test.mjs` (el ciclo completo y la espera de cada fase, la pausa final, el corte por letras, el cambio de `tiempos` a mitad de palabra y el HTML del servidor).
- **Con la CLI:** `khipu add texto-escritura` copia el componente y `lib/escritura`, pero si ya tienes `lib/movimiento.ts` (lo traen `numero-animado`, `grafico`, `progreso`…) lo deja como está, sin `ESCRITURA`, y `lib/escritura` no compila. Vuelve a copiarlo con `khipu add lib/movimiento --force` (la clave, no el nombre `movimiento`, que también es el componente de `ProveedorMovimiento`).

### Escena ilustrada (`patrones/burbuja`, `patrones/chip-flotante`)
Piezas para una escena con personaje (una mascota en una portada, un asistente en un estado vacío). La escena misma —la ilustración, dónde va cada pieza— es de cada app; estas piezas no saben de ningún dominio.
- **`Burbuja({ children, pensando?, cola? })`**: globo de diálogo (`rounded-2xl` con la esquina de `cola` casi recta: `inicio` abajo a la izquierda, `fin` abajo a la derecha) o, con `pensando`, nube redonda con dos burbujitas hacia `cola`. `bg-card text-card-foreground ring-border shadow-elevada`, `text-titulo font-bold`. Solo presenta.
- **`BurbujaCharla({ frases, icono?, cola?, avance?, retraso?, vueltas?, pausada?, tiempos? })`**: charla sola. Arranca quieta en la primera frase; cuando está en pantalla (`useInView`) espera `pausa` + `retraso`, piensa la siguiente (`icono` y tres puntos `animate-pulse` desfasados `CHARLA.puntos`), la escribe letra a letra con cursor (`animate-caret-blink`) y la deja quieta `pausa`. **Se detiene (WCAG 2.2.2):** da `vueltas` vueltas a todas las frases (1 por defecto) y se queda quieta en la primera (o, tras un `avance`, en la que saltó); se pausa fuera de pantalla, con la página oculta (`visibilitychange`) y con `pausada` (que deja quietos también los puntos y el cursor), y sigue donde quedó al volver. `vueltas={Infinity}` la deja en bucle: entonces la página tiene que ofrecer un control que ponga `pausada`. Cada `avance` nuevo salta a la siguiente frase (p. ej. al tocar a la mascota), la anuncia y da otra tanda de `vueltas`. **Cadencia (`CHARLA` en `lib/movimiento.ts`):** piensa 1,3 s, 38 ms por letra, 2,8 s de pausa; `tiempos` cambia la que haga falta (una clave en `undefined` o que no es un número ≥ 0 no pisa la de `CHARLA`: `tiemposCharla`). **Sin JS o con «reducir movimiento»** se ve la primera frase completa (es lo que pinta el servidor) y `avance` pasa a la siguiente, completa. **Accesibilidad:** lo visible es `aria-hidden`; una región `sr-only` con `aria-live="polite"` lleva siempre una frase entera (`anuncioCharla`): la primera y, después, la que se pidió con `avance`, cuando queda completa. La charla sola no la cambia, así el lector no oye una frase nueva cada pocos segundos ni letras sueltas o puntos. El `icono` es decorativo (un foco con `bg-acento-2 text-acento-2-texto`, por ejemplo). `VistaCharla({ frases, estado, icono?, cola?, puntos?, pausada? })` pinta un `EstadoCharla` sin tiempos, para manejar la charla desde fuera. Helpers puros en `lib/charla.ts` (`estadoInicialCharla`, `siguienteCharla`, `saltarCharla`, `esperaCharla`, `textoCharla`, `anuncioCharla`, `charlaCorre`, `tiemposCharla`), fijados por `scripts/tests/burbuja.test.mjs`.
- **`ChipFlotante({ icon?, children, destacado?, desfase?, pulso? })`**: chip elevado (`shadow-elevada`, `text-control font-semibold`) que flota sobre la escena: sube `FLOTACION.amplitud` (10 px) y baja en `FLOTACION.duracion` (6 s), con `desfase` (s) para que varios no floten al unísono. Normal: `bg-card`, icono `text-acento-superficie-texto`; `destacado`: acento pleno en los dos temas (`bg-acento text-acento-texto`). Cada `pulso` nuevo lo hace latir una vez (0,7 → 1,12 → 1 en `DURACION.trazo`), para acompañar un evento. Con «reducir movimiento» no flota ni late. La posición absoluta la pone quien lo usa; es contenido visible, no un control, y su icono es decorativo.

### Apariencia

La **paleta** (los tres acentos), el **tono del modo oscuro** y la **tipografía** son preferencias de cada usuario, independientes del tema (claro/oscuro/sistema, de next-themes) y del diseño. Se eligen en `PanelApariencia` («Apariencia…» del menú de usuario) y se guardan en `localStorage` (`khipu-paleta`, `khipu-oscuro`, `khipu-fuente`). Mismo patrón que los diseños, con un solo proveedor para las tres preferencias:

| Pieza | Qué hace |
|---|---|
| `components/apariencia-opciones.ts` | `PALETAS` (`lima` por defecto, `indigo`, `oceano`, `coral`, `violeta`; cada una con `valor`, `etiqueta` y `muestra` de 3 colores), `TONOS_OSCURO` (`medianoche` por defecto, `grafito`, `tintado`; `muestra` y `lienzo`), `FUENTES` (`inter` por defecto, `jakarta`, `manrope`, `dmsans`, `figtree`; cada una con su `familia` CSS), `PALETA_POR_DEFECTO`, `TONO_OSCURO_POR_DEFECTO`, `CLAVE_PALETA`, `CLAVE_TONO_OSCURO`. No importa nada: lo usan el servidor, el cliente y los tests |
| `components/apariencia.tsx` | `AparienciaProvider({ paletas?, tonosOscuro?, fuentes?, inicial?, onCambio? })` escribe `data-paleta`, `data-oscuro` y `data-fuente` en `<html>` y en `localStorage`. `useApariencia()` devuelve `{ paleta, setPaleta, paletas, tonoOscuro, setTonoOscuro, tonosOscuro, fuente, setFuente, fuentes }`; sin proveedor, listas vacías y no falla |
| `components/script-diseno.tsx` | `ScriptDiseno` acepta `paletas`, `tonosOscuro`, `fuentes` e `inicial` y aplica `data-paleta`, `data-oscuro` y `data-fuente` antes del primer pintado, sin parpadeo. Un valor guardado que no está en la lista se ignora |
| `components/nav/selector-apariencia.tsx` | `SelectorPaleta` (círculos con la muestra de 3 colores), `SelectorTonoOscuro` (mini pantalla: lienzo, tarjeta y acento, con el nombre), `SelectorTipografia` («Aa» dibujado en cada fuente) y `SelectorApariencia` (los tres juntos; `textos` traduce sus rótulos y el nombre de cada grupo). Cada grupo es un `role="radiogroup"` con flechas, `aria-label` y tooltip; `grande` agranda las muestras |
| `components/nav/panel-apariencia.tsx` | `PanelApariencia({ open, onOpenChange })`: panel derecho con Tema, Paleta, Tono oscuro, Tipografía y Diseño. Lo abre «Apariencia…» de `MenuUsuario` (`mostrarApariencia={false}` lo quita). |
| `Providers` | Ya incluye `AparienciaProvider`; la prop `apariencia` le pasa `inicial`, `onCambio` y las listas |

El tono oscuro se aplica siempre al atributo, pero solo tiene efecto con `.dark`: se puede elegir estando en claro. Los bloques de paleta, tono y fuente van en `html:root[…]`: la misma especificidad les gana a `:root` y a `.dark` sin depender del orden.

**Guardarlo por usuario.** `inicial` (p. ej. leído del perfil en el servidor) gana sobre `localStorage`; `onCambio` recibe `{ paleta, tonoOscuro, fuente }` en cada cambio. Pasa el mismo `inicial` a `ScriptDiseno` para que el primer pintado ya sea el del usuario:

```tsx
// app/layout.tsx — Server Component
import { Providers } from "@/components/providers";
import { ScriptDiseno } from "@/components/script-diseno";
import { guardarApariencia, leerApariencia } from "./apariencia-acciones"; // "use server": lee y guarda en tu backend

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const inicial = await leerApariencia(); // { paleta?: string; tonoOscuro?: string; fuente?: string }
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <ScriptDiseno inicial={inicial} />
      </head>
      <body>
        <Providers apariencia={{ inicial, onCambio: guardarApariencia }}>{children}</Providers>
      </body>
    </html>
  );
}
```

**Tipografía.** Inter es la fuente de la app (`--font-sans`). Las otras las carga la app con `next/font/local` en `--fuente-<valor>` y `preload: false` (solo se descargan si alguien las elige), y `html[data-fuente="<valor>"]` las pone en `--font-sans`. Los datos (correlativos, ids, código) siguen en JetBrains Mono.

**Agregar una paleta:** (1) un bloque `html:root[data-paleta="…"]` en `src/styles/tokens.css` que redefina solo `--acento`, `--acento-texto`, `--acento-2`, `--acento-2-texto` y `--acento-3`; (2) su entrada en `PALETAS` (la `muestra` con los mismos hex); (3) su nombre en `PALETAS` de `scripts/verificar-contraste.mjs`, para que `npm run check:contraste` la mida en claro y en los tres tonos oscuros.

### Iconos

- **Phosphor** (`@phosphor-icons/react`, dependencia del paquete). Dos reglas por tipo. **Funcionales** (caret, check, cerrar, más/menos, flechas, ⋯, lupa, copiar, refrescar, spinner, hamburguesa): **bold** siempre (`PESO_ICONO_FUNCIONAL`); en un glifo de un trazo el relleno suave se veía como un triángulo o una mancha, y `scripts/iconos-funcionales.mjs` agrega `weight="bold"` a los que falten.
- **Semánticos** (menú, encabezados, tarjetas, estados, avisos): **duotono** (`PESO_ICONO`); el estado activo o destacado (ítem del sidebar, métrica destacada, tab activa) va en **relleno** (`PESO_ICONO_ACTIVO`, `fill`). En cliente, el `IconContext` de `Providers` fija el duotono; en un Server Component se importa de `@phosphor-icons/react/dist/ssr` con `weight` explícito.
- **Nunca con fondo ni contenedor**: nada de cajas teñidas detrás de un icono. El color dice el significado: `success-foreground` / `warning-foreground` / `destructive-texto` para estados, `muted-foreground` para lo neutro, `acento-2-texto` para categorías.
- **Tamaños:** 18 px en el menú y el sidebar, 16 px en encabezados de tarjeta y controles, 19 px para el tipo de documento en tablas, 18 px en actividad, 15 px dentro de botones.
- **Tipo de prop:** las props `icon`/`icono` del kit son `IconoComponente` (`lib/iconos.ts`), que acepta componentes de Phosphor y de Lucide (Lucide ignora `weight`). Quien ya pasaba iconos de `lucide-react` no tiene que cambiar nada; `lucide-react` es peer opcional. `scripts/tests/iconos-tipo.test.mjs` verifica que ambos sigan siendo asignables.

### Fechas

`EntradaFecha` y `Calendario` aceptan `locale` (`"es"` por defecto, `"en"`): fecha del disparador, mes, días de la semana, «Hoy» y «Mes anterior/siguiente» siguen el idioma; el `placeholder` y el `etiquetaLimpiar` por defecto de `EntradaFecha` también («Pick a date», «Clear date»); si se pasan, mandan. `formatearFecha(iso, locale)` y `formatearFechaHora(iso, locale)` (`lib/formato`) escriben «15 Set 2026» o «Sep 15, 2026».

`EntradaFecha` abre un **calendario propio** en un popover (`formularios/calendario.tsx`), no el selector nativo del navegador, que no se puede estilizar y cambiaba con cada sistema. El disparador es un `CAMPO` con icono de calendario, la fecha como «15 Set 2026» o «Sep 15, 2026» con `locale="en"` (o el `placeholder`) y un caret que gira. El valor sigue siendo ISO `YYYY-MM-DD`, con las mismas props; `conVistaPrevia` queda sin efecto.

- **Calendario:** mes en el idioma de `locale` («Setiembre 2026» en `es`, «September 2026» en `en`), semana de lunes a domingo, días de 36 px en círculo. Hoy va en el acento suave; el elegido, en `primary`. Los días fuera de `min`/`max` quedan deshabilitados y el teclado se detiene en el primer y el último día habilitado; la cabecera no pasa a un mes sin días habilitados (`aria-disabled`) y un `valor` fuera de rango abre en el límite más cercano. Botón «Hoy» al pie.
- **Teclado** (patrón de grilla de fechas de WAI-ARIA): al abrir, el foco va al día elegido o a hoy. Flechas por día o semana, RePág/AvPág por mes (con Shift, por año), Inicio/Fin al comienzo o fin de la semana, Enter o Espacio para elegir. Al elegir, el foco vuelve al disparador.
- **Fechas sin zona horaria:** `lib/calendario.ts` arma todo en hora local al mediodía. `new Date("2026-09-01")` es UTC y en Lima mostraba el día anterior.

- **Rango** (`Calendario modo="rango"`, `valor={{ desde, hasta }}`): pinta el tramo, y los extremos se nombran «…, inicio» y «…, fin»; la grilla es `aria-multiselectable`. Sin `desde`, o con el tramo completo, el clic empieza otro; con solo `desde`, un día igual o posterior lo cierra y uno anterior lo sustituye. Con `meses={2}` se ven dos meses desde `md` y uno por debajo, y el teclado los recorre como una sola grilla; la cabecera avanza de a un mes. `textos` sustituye cualquiera de sus textos.
- **`EntradaRangoFechas`:** dos fechas (desde/hasta) que abren el mismo calendario de rango, más atajos (Hoy, 7 días, 30 días, Este mes). Cada fecha mide `w-48` (`md:w-44`) para leerse entera; si no caben, pasan a dos líneas. Desde «inicio», el calendario espera el fin tras el primer clic; desde «fin», un día igual o posterior cierra. Ninguna fecha recorta a la otra: los límites son `min`/`max`, y un atajo que se salga queda deshabilitado, con el porqué en su `title` (`textosAtajos.fueraDeRango`). `locale`, `textosAtajos` y `textosCalendario` traducen.

- **`EntradaMes`** (un período `YYYY-MM`): el disparador de `EntradaFecha` con el texto «Setiembre 2026» y una grilla de 4 × 3 meses con navegación por año; `min` y `max` son meses. El elegido va en `primary` y el mes actual en el acento suave; los de fuera quedan atenuados (`aria-disabled`). Teclado: flechas (un mes en horizontal, tres en vertical), RePág/AvPág por año, Inicio/Fin a enero o diciembre. `locale`, `placeholder`, `etiquetaLimpiar` y `etiquetaAnio*` traducen.

### Horas (`formularios/entrada-hora`, `formularios/entrada-fecha-hora`)

`EntradaHora` es un `CAMPO` de texto con un botón de reloj: se teclea o se elige de una lista (base-ui `Autocomplete`), así que no hay selector nativo del navegador.

- **Valor:** `"HH:mm"`, o `"HH:mm:ss"` con `segundos`, siempre en 24 h; sin hora, `""`. Sin `segundos`, un valor `"HH:mm:ss"` (lo que devuelve un `TIME` de SQL) se marca como inválido: recórtalo antes de pasarlo. `ciclo="12"` solo cambia lo que se escribe (a. m./p. m., en `textos.am`/`textos.pm`); no sale del `locale`, que solo elige los textos por defecto.
- **Lista:** cada `paso` minutos (30 por defecto), desde `min` (o 00:00) hasta `max` (o el fin del día). Al abrirse queda en la hora elegida; a medio teclear muestra las que empiezan así (el cero inicial no cuenta).
- **Tecleo:** `h:mm` o `hh:mm` (con `:ss` opcional si `segundos`), y en 12 h con el sufijo. Cualquier minuto vale, no solo los de la lista. **No adivina:** «930» o «9» no son horas.
- **Inválido** (no es una hora o queda fuera de `min`/`max`, inclusive): `onCambio("")` en el acto y el texto sigue a la vista; el borde rojo, `aria-invalid` y `textos.invalido` llegan al salir del campo o con Enter. El `<input>` lleva `setCustomValidity`, así un `<form>` nativo no se envía. `onInvalido` entrega `"formato"` o `"rango"`; `mostrarAviso={false}` deja el mensaje a la app.
- **Teclado:** flechas para recorrer la lista, Enter para elegir, Escape para cerrarla.
- `min`/`max` no cruzan la medianoche: con `min` mayor que `max` no hay hora válida.

`EntradaFechaHora` pone `EntradaFecha` y `EntradaHora` juntas (una debajo de otra si no caben) con un solo valor `"YYYY-MM-DDTHH:mm"`, hora local y sin zona: si la app necesita una, la convierte ella. Sin segundos. `min`/`max` usan el mismo formato: limitan los días del calendario y, solo en el primer y el último día, las horas. Mientras falte una parte o el conjunto quede fuera, el valor es `""` y lo elegido sigue a la vista. `id` es el de la fecha; la hora usa `<id>-hora` y se nombra con `textos.hora`.

Las dos son controladas: para vaciar desde fuera algo a medias (cuando `valor` ya es `""`), remonta con `key`.

### Selección múltiple (`formularios/select-campo`, `formularios/combobox`, `formularios/chip-quitable`)

Para elegir varios de un catálogo local (estados, sucursales, series), con `multiple` en `SelectCampo` o en `Combobox`: `valor` es `string[]` y `onCambio` entrega el arreglo en el orden en que se eligió. Sin `multiple` los dos se comportan como siempre. La lista marca las elegidas con un check y sigue abierta al elegir (en `Combobox`, salvo que se haya escrito para filtrar: entonces base-ui la cierra).

- **Cuál usar:** `SelectCampo` para pocas opciones conocidas; el campo solo resume («3 seleccionados», `textoResumen`). `Combobox` para catálogos en los que conviene escribir para buscar y ver qué va elegido.
- **Chips:** el campo mide siempre una línea (`h-control`). Pinta los primeros `maxChipsVisibles` (2) y luego «+N» (`textoMas`; `etiquetaMas` es lo que oye un lector de pantalla). No mide cuántos caben, para no mover el layout; las etiquetas largas se cortan con «…».
- **Teclado:** Retroceso con el buscador vacío quita el último elegido, también si está tras «+N»; ← entra a los chips visibles (Retroceso o Supr quitan el enfocado). Escape cierra la lista; con ella cerrada no toca la selección y la tecla llega al contenedor (por ejemplo, cierra un `Dialog`). En el modo simple es distinto, como siempre: si hay valor, ese Escape lo borra y no sigue.
- **Textos:** `etiquetaQuitar`, `etiquetaSeleccion`, `textoMas`, `etiquetaMas` y `textoResumen`, con valor por defecto en español.
- Un valor que no está en `items` (catálogo aún sin cargar) se muestra en el `Combobox` con el propio valor y no se pierde al cambiar la selección.
- `ChipQuitable` es la pieza del chip, para usarla suelta; el `Chip` de `patrones/pill-estado` es el informativo, que no se quita.
- Búsqueda remota: no en este modo (#106).

### Pestañas (`navegacion/tabs`)

`Tabs` tiene dos modos. Con `children` (función `render(id)`) o `paneles` monta un `Panel` por pestaña (solo el activo, con `pt-4`). **Sin ninguno de los dos es una tira sola**: no se monta ningún panel —ni su `pt-4`, así que no queda hueco bajo la tira— y las pestañas no llevan `aria-controls` (no hay panel al que apuntar); `role="tablist"`, `role="tab"` y `aria-selected` se mantienen. Úsala cuando el contenido lo pinta la app fuera del componente (estado propio, barras de herramientas, bloques hermanos): `<Tabs items={…} valor={v} onCambio={setV} />` y debajo `{v === "a" ? … : …}`. Con paneles el marcado no cambia. Los iconos dentro de una pestaña (`linea` y `segmentado`) miden `size-4` y no se encogen (`[&_svg:not([class*='size-'])]:size-4`, la misma regla que `ui/button`): no hace falta `className="size-4"` en cada icono.

**Contadores y nombre.** `items[].contador` acepta `number | string`: el número se pinta tal cual (el 0 también; formatea tú los miles, «1.482», `Tabs` no lo hace) y el texto verbatim («Vencida», «1 resuelto»). `items[].tonoContador` (`"ok" | "aviso" | "error" | "info" | "acento" | "neutro"`, los mismos de `TabsRuta`, con el vocabulario de `PillEstado`/`Chip`: `error` es rojo, `info` el azul informativo y `acento` el acento de la paleta) da el color al contador, con la misma receta (`CONTADOR_PESTANA` + `colorContadorPestana` de `lib/estilos`); sin tono o con `neutro` es gris y toma el acento en la pestaña activa. `etiqueta` es el nombre accesible de la lista (`aria-label` del `tablist`: «Estado de las cotizaciones»); sin ella el `tablist` no tiene nombre, así que pásala siempre que haya más de una tira en la página.

**Desborde.** Las dos presentaciones se desplazan en horizontal cuando las pestañas no entran, sin barra a la vista, y la activa se centra al montar y cada vez que cambia, con `valor` o sin él (clic, flechas; `centrarActiva` de `lib/navegacion`, la misma de `TabsRuta`). La receta del desplazamiento es una sola, `DESPLAZABLE_X` de `lib/estilos`. `segmentado` es **siempre una sola fila** de 34 px (segmentos `h-7` + 3 px de relleno; `SEGMENTADO` es `flex-nowrap`, no se parte en 2–3 filas); el anillo de foco de los segmentos va hacia dentro (`ring-inset`) para que la caja no lo recorte.

**Deshabilitada y foco.** Una pestaña `disabled` se atenúa (50 %), con cursor `not-allowed` y sin hover, en las dos presentaciones y en vertical. Las flechas no se la saltan: recibe el foco, para que se pueda descubrir, pero no se activa (ni con Enter, ni con espacio, ni con clic). Al llegar con Tab al panel se ve el anillo de foco (`FOCO`); si lo metes en una caja con `overflow-hidden`, dale margen para que no lo recorte.

**Accesibilidad de la tira sola.** Sin `controla` las pestañas no declaran `aria-controls`. Si el contenido es una región de la app, dale `role="tabpanel"`, un `id` y `aria-labelledby` (o `aria-label`), y pasa ese `id` en `controla`: `<Tabs items={…} valor={v} onCambio={setV} controla="vista" />` + `<div role="tabpanel" id="vista" aria-label="Documentos">…</div>`. `controla` se ignora cuando hay `children` o `paneles`.

**Vertical** (`orientacion="vertical"`; por defecto `"horizontal"`, que no cambia). Para páginas de configuración con pocas secciones de contenido largo (empresa, certificados, series): `<Tabs orientacion="vertical" etiqueta="Configuración" items={…} paneles={…} />`.
- **Aspecto:** línea de base a la izquierda e indicador lateral de 2 px que se desliza en alto (`ease-salida`, `--duracion-media`; con «reducir movimiento» salta). Cada pestaña mide al menos `h-10`, ocupa el ancho de la lista y parte la etiqueta larga en vez de recortarla; el contador va al final, sin partirse. `estilo` no se aplica: no hay segmentado vertical.
- **Teclado:** ↑/↓ mueven el foco (con vuelta), Inicio/Fin van a los extremos, Enter o espacio activan, igual que ←/→ en horizontal. La lista lleva `aria-orientation="vertical"`. Tab sale de la lista al panel.
- **Ancho:** manda el del propio componente, no el de la ventana (suele convivir con el sidebar). Desde 36rem, lista de 14rem a la izquierda y panel a la derecha. Por debajo (un teléfono de 360 px), la lista queda **arriba** del panel, todavía vertical: así las flechas y `aria-orientation` siguen diciendo lo que se ve y no hay scroll horizontal. Con muchas secciones empuja el contenido hacia abajo: en ese caso, `TabsRuta` o una pantalla por sección. Con paneles el componente es un contenedor de consultas a todo el ancho (`w-full`): dentro de una caja que se ajusta a su contenido (`inline-block`, `position: absolute` sin ancho, `width: fit-content`) mide 0 px y desaparece sin ningún error. Dale un ancho a esa caja (`w-80`, `w-full`).
- **Tira sola:** solo se pinta la lista; el ancho y la columna de contenido los pone la app.

**Cuál usar.** Si la tira solo filtra la misma lista (no cambia de contenido, solo de criterio), usa `GrupoBotones` (toggle group). Si las pestañas son rutas, usa `TabsRuta` (en desarrollo). `Tabs` es para contenido que cambia por pestaña.

### Colapsable (`navegacion/colapsable`)
`Colapsable({ titulo, children, abierto?, defaultAbierto?, onCambio?, className? })`: un bloque plegable suelto con su propio disparador, para lo secundario de una pantalla («Más filtros», «Datos adicionales del comprobante», «Detalle técnico»). Para varias secciones relacionadas en una misma tarjeta, `Acordeon`; para grupos del menú lateral, `GrupoNav colapsable` (§6).
- **Controlado o no:** `defaultAbierto` (cerrado por defecto) o `abierto` + `onCambio(abierto)`.
- **Disparador:** botón de texto `h-control` con caret que gira al abrir; `titulo` va en una línea y se recorta si no cabe. No es un encabezado: si la sección necesita uno en el esquema de la página, ponlo fuera.
- **El contenido sigue montado al cerrar** (`hidden`: fuera del orden de tabulación y del árbol de accesibilidad): lo escrito en sus campos no se pierde y se envía con el formulario. Un campo con error dentro de un bloque cerrado no se ve: ábrelo (modo controlado) al mostrar el error. Si el contenido es caro de montar, renderízalo tú según `abierto`.
- **Foco al cerrar:** si en modo controlado se cierra con el foco dentro (un «Aplicar filtros» del propio bloque, o un cierre desde fuera), el foco vuelve al disparador en vez de caer a `<body>`.
- **Movimiento:** la altura y el caret se animan solo con `motion-safe:`, con `--duracion-media` y `ease-salida`. `Acordeon` se comporta igual, y su disparador lleva el mismo anillo `FOCO`.
- **Accesibilidad** (base-ui `Collapsible`): el botón lleva `aria-expanded` y, abierto, `aria-controls` hacia el panel.

### Tarjetas de métrica

`Kpi` y `Metrica` comparten la anatomía de `TarjetaMetrica` (`patrones/metricas.tsx`), una tarjeta `TARJETA_ELEVABLE` por métrica:

1. **Encabezado:** icono 16 px en el color del `tono` (sin fondo) + etiqueta `text-control` + `acciones` a la derecha (típicamente un `MenuAcciones`, que pone su «⋯»).
2. **Valor:** `text-metrica tabular-nums`; el sufijo («/ 136») en `text-control` terciario.
3. **Visual** (`visual`): `{ tipo: "barra", valor }` (progreso 0–100 de 6 px) o `{ tipo: "puntos", total, marcados }` (segmentos, los marcados en el color del tono); en `Kpi`, `serie` dibuja un sparkline con área.
4. **Pie:** en `Kpi`, `ChipVariacion` (flecha + `12.0%`: verde si es buena, rojo si es mala, neutro si es cero; `invertir` cuando bajar es bueno) + `periodo` en texto terciario; en `Metrica`, la `ayuda`.
5. **Destacada** (`destacada`): la superficie de acento (`acento-superficie`): el acento pleno en claro, superficie teñida con borde de acento y texto pastel en oscuro. El icono pasa a relleno.

Props nuevas, todas opcionales: `icono`, `tono` (`ok | aviso | error | neutro | acento`), `visual`, `destacada`, `acciones`. `serie`, `variacion`, `periodo` e `invertir` no cambian. `FilaMetricas` es una grilla de tarjetas separadas con `gap-3` (mismo export, mismas props). `VisualDeMetrica` y `ChipVariacion` se exportan sueltos.

**Pie, sufijo, ayuda, tono y fila desplazable** (todo opcional):

- `pie` (`TarjetaMetrica`, `Metrica`, `Kpi`): banda inferior pegada a los bordes de la tarjeta y siempre al fondo (`mt-auto`: en una fila de tarjetas estiradas queda alineada con las vecinas aunque una tenga menos contenido; `border-t border-border/60`, `text-etiqueta`, texto terciario). Su margen negativo y el relleno de la tarjeta salen de las mismas variables `--metrica-px`/`--metrica-pb`, así que cambiar el relleno en un sitio basta. Contenido libre (`pie="Vence el 30/11"`) o un par `{ etiqueta, valor }`: la etiqueta a la izquierda y el valor a la derecha (medio y tabular), sin que la app escriba `flex justify-between`.
- `valorConTono` (`Metrica`, `Kpi`): el valor y la `ayuda` toman el color de texto del `tono` (`success-foreground`, `warning-foreground`, `destructive-texto`; `acento` el del acento). Con `tono` neutro o sin él no cambia nada, y en una tarjeta `destacada` manda `text-current`. `npm run check:contraste` mide esos pares (éxito, aviso y error sobre `--card` y sobre `--secondary`, y el tono `acento` en claro y oscuro).
- `Kpi sufijo` («/ 136», «%») y `Kpi ayuda` (texto de apoyo bajo la tendencia) igualan a `Metrica`; `Metrica ayuda` ya no es obligatoria (sin ella no hay fila).
- `FilaMetricas desplazable`: bajo `md` la fila es un carrusel horizontal con snap (tarjetas de al menos 11 rem) en vez de apilarse; es un `role="region"` con `aria-label` (`etiqueta`, por defecto «Métricas») y `tabIndex=0` para desplazarla con el teclado, solo mientras desborda (`metricas-desplazable.tsx`, cliente, mide con `ResizeObserver`): desde `md` es la grilla de siempre y no es una parada de Tab vacía. Hasta medir (servidor y primer render) se asume que desborda.

### Gráficos

- Con una serie, `GraficoBarras` pinta las barras en `--chart-base` (el `acento-2` de la paleta; en oscuro al 38 %) y la barra `destacado` (índice) en `--chart-destacado`, el `acento` pleno. Con varias series usa `--chart-1..5` en orden fijo. `GraficoLineas` y `Sparkline` usan `--chart-1`.
- Dentro de otra tarjeta (la sección del panel), `GraficoBarras plano` y `etiquetadoPor` con el id del título de la sección; `descripcion` resume el gráfico para un lector de pantalla y `tituloDeCategoria` da el texto de cada barra (title y tooltip). Con muchas categorías (los días de un mes), `rotuloVisible` deja rótulo solo en algunas. Un valor 0 no dibuja barra. `enteros` (en `GraficoBarras` y `GraficoLineas`) deja el eje Y solo con marcas enteras, para conteos; por defecto la escala admite decimales (`lib/escala-grafico`).
- **Accesibilidad (WCAG 1.4.11):** el relleno pastel no llega a 3:1 sobre la tarjeta en claro, así que cada barra (y cada muestra de la leyenda) lleva un borde de 1 px en `--chart-trazo-*` (`base`, `destacado`, `3`, `4`, `5`), que sí supera 3:1 en las 5 paletas y los 3 tonos oscuros; `npm run check:contraste` lo comprueba. `GraficoLineas` con varias series usa esos mismos colores de trazo. Además, el valor de cada barra va en su `<title>` y en el tooltip: ningún dato se comunica solo por el color.
- Rejilla recesiva, etiquetas de eje en texto terciario, leyenda solo con ≥ 2 series, máximo 5 series.
- **Barras apiladas:** `GraficoBarras apiladas` pone una barra por categoría con las series una sobre otra (la escala cubre la suma; solo el segmento de arriba lleva las esquinas redondeadas; cada segmento conserva su borde `--chart-trazo-*` y entre segmentos queda un hueco de 2 px donde se ve la tarjeta: en oscuro el relleno y el borde de dos series contiguas son casi iguales y sin hueco no habría frontera). Los colores siguen `ORDEN_COMPOSICION` (`lib/escala-grafico`: base, destacado, `--chart-4`, `acento-3`, `--chart-5`), que nunca junta `destacado` con `acento-3`; `npm run check:contraste` mide la distancia OKLab (ΔE ≥ 7,5) entre los bordes de series contiguas en las 20 combinaciones. Sin `descripcion`, el `<desc>` resume cada categoría con sus series y el total. El tooltip añade el total (`textoTotal`, «Total» por defecto, para traducirlo) y el `<title>` de cada categoría resume series y total.
- **Líneas con área y guiones:** `GraficoLineas area` rellena bajo cada línea con su color al 14 % (sin hex: el mismo token del trazo); una `Serie` con `discontinua: true` va a guiones y su muestra en la leyenda también (metas, proyecciones, el período anterior; no se rellena). `GraficoLineas` ahora se nombra y se describe como las barras (`etiqueta`, `etiquetadoPor`, `descripcion`, `plano`) y, sin `descripcion`, el `<desc>` dice por serie de dónde a dónde va y su máximo (el `<title>` de cada categoría es solo el tooltip nativo del puntero).
- **Dona:** `GraficoDona({ partes, centro, titulo, formato, etiquetadoPor, etiqueta, descripcion, tamano, plano })` para composiciones (medios de pago, estados): hasta 5 partes; con más, las últimas se agrupan en «Otros» (`textos.otros`, traducible) y el porcentaje sigue siendo sobre el total completo. **Usa la paleta de las barras (relleno pastel + borde `--chart-trazo-*`, que supera el 3:1), no `--chart-1..5` en bruto**: `--chart-2` y `--chart-3` dan 2,5 y 2,2 sobre blanco y no tienen par de borde. Los sectores van separados por un hueco de 2 px y en el orden `ORDEN_COMPOSICION`, como las apiladas. La leyenda lista nombre, valor y porcentaje. El valor y el porcentaje van también en el `<title>` de cada sector y en el `<desc>` (o en `descripcion`): el color no carga solo la información. `centro` va en el hueco (p. ej. el total). Un total 0 deja el anillo vacío; una sola parte llena el anillo.
- **Movimiento:** las líneas se dibujan, el área y la dona aparecen con un fundido y las barras crecen; con «reducir movimiento» no hay dibujo ni fundido. El servidor no conoce esa preferencia, así que el `initial` de una animación nunca depende solo de `useReducedMotion()`: al hidratar es el mismo del servidor y se acorta la `transition`; un gráfico montado ya en el cliente nace en su estado final (`useNaceQuieto`, en `datos/nace-quieto`; interno, ADR 0001). Antes de hidratar manda el CSS: cada elemento animado de un gráfico lleva su `motion-reduce:…!` con el estado final, así que no puede usar `opacity`, `transform` ni `stroke-dasharray` para hover o resaltado (con la preferencia quedan fijos; úsalo en un hijo o en otra propiedad).

### Código de verificación (`formularios/campo-codigo`)

`CampoCodigo` es el código de un solo uso de un registro o de «Olvidé mi clave» (por correo o SMS), en casillas.

- **Props:** `id` (el de la primera casilla; las demás `<id>-2`…), `longitud?` (6), `valor?` + `onCambio?(codigo)` (controlado) o `defaultValor?`, `onCompleto?(codigo)` (al llenarse la última, desde el cambio: no al montar con un valor ya completo), `name?` (un `<input type="hidden">` para el envío nativo), `disabled?`, `autoFocus?`, `invalido?`, `describidoPor?`, `textos?` (`grupo`, el nombre del `role="group"`, y `digito(posicion, total)`, el de cada casilla: «Dígito 1 de 6»).
- **Comportamiento:** solo dígitos; el código es una cadena **sin huecos** (escribir en una casilla posterior a la primera vacía escribe en la primera vacía, y el foco salta a ella), así controlado y no controlado guardan lo mismo. Escribir avanza; Retroceso con dígito lo borra (los de la derecha se corren) y en una casilla vacía vuelve a la anterior y la borra; Supr borra; ←/→, Inicio y Fin mueven el foco. Pegar el código entero en **cualquier** casilla rellena todas (se ignoran espacios y guiones: «123 456»); un trozo rellena desde la casilla.
- **Móvil:** `inputMode="numeric"`, `pattern="[0-9]*"` y `autoComplete="one-time-code"` en la primera casilla (el teclado ofrece el código recibido). Las casillas **no** llevan `maxLength`: el autocompletado del sistema mete el código entero en una sola casilla y se reparte; un teclado que borra sin mandar una tecla (Android) se trata como Retroceso. Solo la primera casilla vacía está en el orden de Tab (con el código completo, la última). Seis casillas de 40 px caben en 360 px.
- **Nombre del grupo:** `textos.grupo` si se pasa; si no, dentro de un `Campo` con el mismo `id`, la etiqueta del campo (`aria-labelledby`); suelto o con otro `id`, «Código de verificación». Cada casilla se llama siempre por su posición.
- **Con `Campo`:** con el mismo `id`, la etiqueta apunta a la primera casilla, el error marca **todas** con `aria-invalid` (borde rojo de la receta `CAMPO`) y el mensaje se enlaza **una vez**, con `aria-describedby` en el grupo. La lógica pura (`escribirDigitos`, `borrarDigito`, `soloDigitos`, `textoEscrito`) y los manejadores de eventos de las casillas (`crearControlCodigo`, sin React ni DOM, para probarlos con casillas falsas) viven en `lib/codigo-verificacion`.

### Botón de Google (`patrones/boton-google`)

`BotonGoogle` monta el botón **oficial** de Google Identity Services (GIS) para «Registrarse / Acceder / Continuar con Google». El aspecto es el de Google y no se reestiliza: solo se eligen sus opciones.

- **Props:** `clientId` (el Client ID de OAuth de la app, normalmente de una variable de entorno pública; vacío o `undefined` = no configurado: no se carga nada), `onCredencial(idToken)` (el `credential` de GIS, un JWT que **el backend verifica**; el componente nunca lo registra), `texto?` (`"continue_with"` por defecto, `"signup_with"`, `"signin_with"`), `tema?` (`"claro"` / `"oscuro"`; por defecto sigue a `next-themes`: claro → `outline`, oscuro → `filled_black`), `forma?` (`"pill"` por defecto, como los botones del kit, o `"rectangular"`), `idioma?` (el `locale` del texto del botón, que escribe Google), `onErrorCarga?(error)`, `textos?` (`cargando`, `noDisponible`, `reintentar`, `errorCarga`, `noConfigurado`).
- **Carga:** `https://accounts.google.com/gsi/client` una sola vez por página (la promesa se comparte entre botones y se reutiliza un `<script>` con esa URL que ya haya puesto la app). Si el script falla o no responde en 10 s, el botón deja en su lugar «Reintentar con Google» (`reintentar`) con el mensaje `errorCarga`: pulsarlo vuelve a descargar el script, porque el fallo no queda cacheado (si el que falló era el `<script>` de la app, el reintento lo quita y pone uno nuevo: una etiqueta que ya terminó no se vuelve a descargar), y lleva el foco al marco del botón (`tabIndex={-1}`) para que no caiga al `<body>` cuando el botón de reintento desaparece; una región `role="status"` fija, fuera del bloque que se oculta y vacía mientras se ve el error, pasa a «Cargando…» y el lector de pantalla lo anuncia. Cambiar el tema, el texto, la forma o el idioma también reintenta, y si carga el botón oficial aparece sin recargar la página: su contenedor sigue montado (oculto) mientras se ve el mensaje. Sin `clientId` el botón queda deshabilitado («Google no disponible»). Mientras carga, un `Skeleton` de 40 px (la altura del botón grande de Google) evita el salto de diseño.
- **Ancho:** el del contenedor, dentro de 200–400 px (el rango que acepta GIS): en un móvil de 360 px ocupa el ancho disponible.
- **`initialize` es global a la página:** con dos botones, el último montado decide el `callback`. Cambiar el tema vuelve a pintar el botón.
- **CSP de la app:** `script-src https://accounts.google.com/gsi/client`, `frame-src` y `connect-src https://accounts.google.com/gsi/` y `style-src https://accounts.google.com/gsi/style`.
- **COOP de la app:** si envía `Cross-Origin-Opener-Policy`, que sea `same-origin-allow-popups` en las páginas con el botón. El botón no usa FedCM (`use_fedcm_for_button`), así que Google responde desde una ventana emergente; con `same-origin` la ventana queda en blanco y `onCredencial` nunca se llama.
- La lógica sin React (`crearCargadorGoogle`, `montarBotonGoogle`, `intentarBotonGoogle`, `anchoBotonGoogle`) vive en `lib/google-identidad`, con tipos locales para no chocar con `@types/google.accounts`.

### Grupos (`formularios/grupo-casillas`, `formularios/grupo-campos`)

- **`Casilla indeterminado`:** fondo de marcada con un guion, `aria-checked="mixed"`, sin importar `checked`. Es el dibujo de la casilla de `TablaDatos` (receta `CASILLA`, 18 px: va junto a un texto, no mide `h-control`). `value` es lo que envía un `<form>` nativo junto a `name`.
- **`GrupoCasillas`:** varias casillas bajo una leyenda, con el valor como `string[]` (permisos, roles, columnas a exportar). `valor` + `onCambio` o `defaultValor`; `onCambio` entrega la selección en el orden de `opciones` y conserva los valores que no están en ellas.
  - **`seleccionarTodos`:** casilla padre (`textoSeleccionarTodos`). Indeterminada con una selección parcial; al pulsarla marca todas las habilitadas o, si ya lo están, las desmarca. Las deshabilitadas no cambian: si una queda sin marcar, el padre sigue en parcial.
  - **`ayuda` / `error`:** como en `Campo`, se muestra uno de los dos. Con `error` las casillas llevan `aria-invalid` y el mensaje se anuncia.
  - **`nombre`:** un `<form>` nativo envía `nombre=valor` por cada marcada; la casilla padre no se envía, ni las deshabilitadas (como en HTML). Sin control, `form.reset()` no restaura la selección: remonta con `key`.
  - No va dentro de un `Campo` (que etiqueta un solo control): la leyenda es su etiqueta.
- **`GrupoCampos`:** `fieldset` nombrado por su `leyenda`, con `descripcion` y los campos en rejilla (`columnas`, 2 por defecto). El título es el de una cabecera de sección (§11). Dentro de `Formulario` ocupa todo el ancho. No tiene `disabled`: las casillas e interruptores del kit no heredan el de un `fieldset`.
- **Teclado:** Tab recorre las casillas una a una y Espacio marca o desmarca.

### Grupo de entrada (`formularios/grupo-entrada`)

`GrupoEntrada` mete texto, icono, botón o select en la misma caja que una `Entrada` (URL con `https://`, serie con prefijo, documento con «Buscar»). La caja mide `h-control`, lleva el borde y el anillo de `CAMPO` en `focus-within` (`GRUPO_CAMPO`) y se pinta en error o deshabilitada según la `Entrada`.

- **Orden:** `accionInicio`, `prefijo`, control, `sufijo`, `accionFin`; en RTL se invierte solo.
- **Adornos:** texto o número se suma al `aria-describedby` del control; un elemento (un icono) queda `aria-hidden`. Si debe leerse, pásalo como texto.
- **Acciones:** `Button` `size="xs"` o `"icon-xs"`, o `SelectCampo`. El grupo no les cambia props: el `disabled` es de cada una. El `SelectCampo` va **hijo directo** de `accionInicio`/`accionFin`: el slot lo compacta por CSS; envuelto (un `Tooltip`, un `div`) se ve a tamaño completo.
- **Con `Campo`:** envuelve al grupo y el `id` va en la `Entrada`. Un `SelectCampo` en una acción lleva su propio `id` y su `etiqueta`; el error del campo no le llega.
- **Solo `Entrada`** como control principal. `AreaTexto`, `Combobox` y `EntradaFecha` dibujan su propio borde. `EntradaMonto`, `EntradaDecimal`, `Contrasena` y `Buscador variante="campo"` ya son un `GrupoEntrada` por dentro: no se envuelven en otro.
- **Control propio:** `useGrupoEntrada()` (`formularios/grupo-entrada-contexto`) dice si está como control principal (fuera de él, y en las acciones, es `null`); ahí usa `CAMPO_EN_GRUPO`, `data-grupo-control` y `describidoPor`. El contexto atraviesa portales: para compactar algo dentro de una acción, usa CSS sobre el hijo directo.
- **Si usas la CLI y ya tienes `entrada` o `lib/estilos`:** `khipu add grupo-entrada` no los sobrescribe (sin `--force` saltan los archivos que ya existen): sin el `lib/estilos` nuevo no compila (falta `GRUPO_CAMPO`) y con la `entrada` anterior se ve un borde doble. Vuelve a copiarlos con `node cli/khipu.mjs add entrada lib/estilos --force`; `--force` pisa también sus dependencias (`lib/utils`, `campo-contexto`), con tus cambios locales.

### Indicador superpuesto y estado del avatar (`ui/indicador-badge`, `ui/avatar`)

`IndicadorBadge` envuelve un icono, un botón o un avatar y pone en su esquina superior derecha un contador (`cuenta`) o un punto (`punto`). `Badge` (`ui/badge`) sigue siendo la etiqueta en línea.

- **Contador:** se pinta desde 1. `0`, negativos, `NaN`, infinitos y `undefined` (todavía cargando) no pintan nada; los decimales se truncan. Por encima de `max` (99) se ve «99+». El contenedor y el hijo se conservan cuando la cifra aparece o desaparece: no se pierde el foco.
- **Puntos:** `punto` (10 px, sobresale de la esquina) y `punto="metido"` (8 px, 4 px hacia dentro), para un botón de icono que no puede sobresalir; el hijo tiene que ser del tamaño de un control. Puesto dentro del botón, envolviendo el icono con `className="size-full items-center justify-center"`, cae donde el punto de `CentroNotificaciones`. `atributosMarca` pone `data-*`, `title` o `className` en la marca visible.
- **Tonos:** `error` (por defecto), `ok`, `aviso`, `info`, `neutro`, con los pares plenos de `Chip solido` (§13), medidos por `check:contraste`. Un anillo `ring-card` lo separa del hijo.
- **Nombre accesible:** la marca es `aria-hidden`; el texto es `etiqueta(cuenta)` (por defecto «1 novedad», «3 novedades»; con `punto`, «Con novedades») y lleva la cifra real, no «99+». Se suma al nombre del hijo con `aria-labelledby` («Notificaciones 3 sin leer») si es un `button`, un `a` con `href`, una etiqueta HTML con un `role` que admita nombre (`img`, `link`, `menuitem`…) o un componente con `href`, `onClick` o `aria-label`. Si no (un `div` o un `span` sin rol, al que ARIA prohíbe nombrar), se lee a continuación. `nombrarHijo` lo fuerza (un `<Button type="submit">` no se reconoce solo). `etiqueta={() => ""}` cuando el hijo ya lo dice.
- **Componentes propios:** tienen que pasar `id` y `aria-labelledby` al DOM (el `Button` del kit y `Link` de Next lo hacen). Si no los reenvían, la cifra no se anuncia y no hay aviso: usa `nombrarHijo={false}`.
- **Recorte:** sobresale de la caja del hijo; un contenedor con `overflow-hidden` o con desplazamiento lo corta si no le deja margen.

**`Avatar estado`** (`en-linea`, `ausente`, `ocupado`): punto abajo a la derecha que se distingue por color y por forma (pleno, anillo hueco, barra), con su texto para el lector de pantalla, traducible en `textosEstado`. Sin `estado` el avatar no cambia. **Fíjalo desde el primer render:** pasar de sin estado a con estado (o al revés) vuelve a montar el avatar y la foto se recarga con las iniciales a la vista; cambiar de un estado a otro no. Un control con `aria-label` que envuelva al avatar tapa ese texto: inclúyelo en la etiqueta.

### Tarjeta enlace (`patrones/tarjeta-enlace`)

Para tarjetas de módulo, de empresa o de registro que llevan a otra página. El enlace es el título y su área se estira con un `::after` hasta cubrir la tarjeta («stretched link»): no se anida ningún control dentro del enlace y el lector de pantalla oye un enlace con el nombre del título.

- **Destino:** `href` para un `<a>`, o `render={<Link href="/modulos" />}` para el enlace del router. Sirve en un Server Component.
- **Controles propios:** van en `accion` (o en `children`); funcionan por encima del enlace y tienen su propio tabulador, después del de la tarjeta. El resto del contenido queda debajo y también navega.
- **Foco:** el anillo rodea la tarjeta entera.
- **Título:** `h3` por defecto; `nivel` lo ajusta a la jerarquía de la página.
- El texto de la tarjeta no se puede seleccionar con el ratón. Si hace falta copiar un dato (un RUC), ponlo con `BotonCopiar` en `accion`.

### Botón de cerrar (`ui/boton-cerrar`) y alerta descartable

`BotonCerrar` es la X de todo el kit: `Dialog`, `Sheet` y `PanelLateral` usan `tamano="default"` (32 px); `Popover`, `Toast`, `Banner` y `Alerta`, `tamano="sm"` (18 px, para no hacer más alta la banda). Con `heredarColor` toma el color del tono. Es un `<button type="button">` que reenvía sus props y la `ref`, así que sirve en el `render` de un `Close` de base-ui. Su nombre es `etiqueta` («Cerrar»); cada componente lo pasa desde su propia `etiquetaCerrar` (`ToastProvider` incluido). Para una X propia, usa este componente en vez de pintar otra. Con `disabled` se atenúa al 60 % (40 % con `heredarColor`, que en reposo va al 70 %), muestra el cursor `not-allowed` y no reacciona al puntero.

**`Alerta` descartable:** con `onCerrar` muestra la X al final, después de `accion` («Cerrar aviso», traducible con `etiquetaCerrar`). Como en `Banner`, la alerta no se oculta sola ni recuerda nada: quien la usa deja de pintarla. Si al cerrarla el foco no debe perderse, muévelo tú a un elemento cercano.

### Índice de secciones (`navegacion/indice-secciones`)

Para detalles y formularios largos. `secciones={[{ id, titulo, nivel? }]}` apunta a elementos de la página por su `id`, en el orden en que aparecen; `nivel: 2` sangra una subsección. `etiqueta` («En esta página») es el título visible y el nombre de la navegación.

- **Cuál se marca** (`aria-current="location"`): la última sección cuyo borde superior pasó la línea de lectura (`margenSuperior`, 72 px por defecto: la `TopBar` más un respiro; o el `scroll-margin-top` de la sección, si es mayor). Con la página al final, la última, aunque no llegue a la línea.
- **Elegir una:** desplaza hasta ella (sin animar con «reducir movimiento»), le pasa el foco (le añade `tabindex="-1"` si no tiene) y deja `#id` en la URL con `replaceState`, sin sumar entradas al historial. Con ⌘/Ctrl/Shift el enlace hace lo de siempre, y sin JavaScript sigue siendo un ancla.
- **Colocación:** en su propia columna (`md:grid-cols-[12rem_minmax(0,1fr)]`); desde `md` queda pegado a `margenSuperior`. En `Shell`, el `main` deja de desplazar en horizontal desde `md` en las páginas que tienen un índice (si no, nada se quedaría pegado): el contenido ancho necesita su propio contenedor con scroll, como ya hacen las tablas del kit. Sin `Shell`, ningún ancestro entre el índice y la ventana puede tener `overflow` distinto de `visible` o `clip`. Debajo de `md` va en el flujo, arriba del contenido. Cuenta con que se desplaza la página entera: dentro de un contenedor con scroll propio marca bien las secciones, pero no detecta su final.
- Las secciones pueden montarse tarde o cambiar de alto: se vuelve a medir.

### Área de texto que crece y contador (`formularios/entrada`)

`AreaTexto` mide 3 líneas como mínimo y se redimensiona a mano. Dos props opcionales, independientes:

- **`autoAjuste`:** crece y encoge con el texto, entre `minFilas` (3) y `maxFilas` (sin tope); al llegar se desplaza por dentro. Usa `field-sizing: content` y, donde no existe, mide por JS (al escribir, al cambiar `value`, al cambiar el ancho y en `form.reset()`), sin mover el scroll. Un valor puesto por código sin evento `input` (el `setValue` de react-hook-form) se recoge en el siguiente render del componente. Quita el tirador.
- **`contador`** (con `maxLength`; sin él no pinta nada): «120/250» debajo, en rojo solo si un `value` puesto por código se pasa. El lector de pantalla oye «120 de 250 caracteres» al entrar y, en el último 10 %, lo que queda, un segundo después de dejar de escribir. `textosContador` traduce los tres textos.
- **Qué cuenta:** lo mismo que `maxLength`, unidades UTF-16 (un emoji suele valer 2). Si tu API cuenta otra cosa, valida también en el servidor.
- **Maquetación:** con contador, el área y la cifra van en un `div`; `className` y `ref` siguen siendo del `textarea`.

### Submenús (`ui/menu`, `navegacion/menu-acciones`)
Para agrupar variantes de una misma acción («Exportar ▸ PDF / XML / CSV»). **Un solo nivel**: en un móvil, más no se puede manejar.

- En `ui/menu`: `MenuSubmenu` envuelve un `MenuSubmenuTrigger` (un ítem con caret) y un `MenuSubmenuContent`. El panel sale en `inline-end` y se voltea o reubica si no cabe.
- En `MenuAcciones`: `AccionFila.hijos`. Con al menos una, el ítem abre el submenú y se ignoran `href`, `onClick` y `destructiva` (marca destructiva la acción de dentro); `disabled`, `ayuda`, `icon`, `title` y `separador` siguen valiendo. `[]` es una acción normal.
- Teclado (base-ui): → abre con el foco en el primer ítem, ← o Escape cierran el submenú y devuelven el foco al disparador. En RTL envuelve la app en el `DirectionProvider` de `@base-ui/react`: las flechas y el lado salen de él.

```tsx
<MenuAcciones acciones={[{ label: "Exportar", hijos: [{ label: "PDF", onClick: pdf }, { label: "XML", onClick: xml }] }]} />
```

### Pendientes

Lo pendiente vive en los issues, no en esta lista: el catálogo de v1.0 está en el milestone [«v1.0 — catálogo completo»](https://github.com/bacsystem/khipu-design-system/milestone/1) y el resto en los [issues abiertos](https://github.com/bacsystem/khipu-design-system/issues). Por ejemplo, el nombre repetido `movimiento` en el registro de la CLI es [#135](https://github.com/bacsystem/khipu-design-system/issues/135). Las apps que usan el DS adoptan los cambios al subir de versión, con las notas de cada release.
