# khipu design system

Design system para aplicaciones web de cualquier dominio: tokens (claro/oscuro), componentes base sobre [base-ui](https://base-ui.com), componentes de navegación (sidebar, top bar, selector de contexto, menú de usuario), patrones (métricas, pills, tablas, diálogos, código) y componentes de feedback, formularios, navegación y datos. Stack: **Next.js 15 y 16 · React 19 · Tailwind v4 · Motion · Phosphor**.

Es genérico: cualquier cliente lo puede usar en cualquier proyecto, del dominio o el país que sea. Nació en el portal de facturación electrónica [khipu](https://github.com/bacsystem), pero está desacoplado de él: rutas, textos, iconos y handlers entran por props. Quedan algunos valores por defecto de ese origen (moneda, zona horaria, locale, el diseño por defecto); se están volviendo neutrales en [#355](https://github.com/bacsystem/khipu-design-system/issues/355), sin romper a quien ya los usa.

- **Guía visual** (un solo HTML, claro/oscuro): [`docs/guia-visual.html`](docs/guia-visual.html)
- **Catálogo y convenciones**: [`docs/design-system.md`](docs/design-system.md)
- **Demo en vivo**: `npm run dev` → <http://localhost:3000>: una página por componente, con sus variantes y su código

## Empezar

```bash
npm install
npm run dev        # http://localhost:3000: documentación, una página por componente
npm run typecheck
npm run lint
npm run build
```

## Usarlo en tu proyecto

**Proyecto nuevo:** clona este repo y borra `src/app/(docs)/`, `src/app/_docs/` y `src/app/ejemplos/` cuando tengas tu propio shell.

**Proyecto existente (Next.js + Tailwind v4) — un componente a la vez, con su CLI:**

No hace falta copiar todo `src/components/` a mano ni instalarlo como paquete npm. La CLI (`cli/khipu.mjs`) copia un componente puntual **y sus dependencias** (otros componentes + `lib/`) directo a tu proyecto, y te dice qué paquetes de npm instalar — el mismo modelo que la CLI de shadcn/ui, pero apuntando a este repo en vez de a un registry publicado.

```bash
# Desde la raíz de TU proyecto (no de este repo):
npx github:bacsystem/khipu-design-system list             # ver todos los componentes disponibles
npx github:bacsystem/khipu-design-system add panel-lateral # copia panel-lateral + sheet + button + cabecera-seccion + lib/utils
```

`npx github:...` clona este repo en un caché temporal, instala sus dependencias y compila el paquete (`prepare`) antes de correr la CLI (tarda más que un paquete publicado en npm, es la contrapartida de no publicar nada). Si ya tienes el repo clonado localmente, es más rápido correr `node cli/khipu.mjs add <componente>` directamente desde ahí, apuntando tu proyecto como `cwd`.

Por defecto no sobrescribe archivos que ya existan en tu proyecto (usa `--force` si quieres reemplazarlos). Después de copiar los componentes que necesites, una sola vez por proyecto:

1. Pega en tu `globals.css` los `@import` de [`src/app/globals.css`](src/app/globals.css) y, debajo, el contenido de [`src/styles/tokens.css`](src/styles/tokens.css) (`:root`, `.dark`, las paletas `html[data-paleta]`, los tonos oscuros `.dark[data-oscuro]` y los diseños `html[data-diseno]`) y de [`src/styles/theme.css`](src/styles/theme.css) (`@custom-variant dark`, `@theme inline`, `@layer base` y la regla de «reducir movimiento»). Los tokens se llaman como en shadcn (`--background`, `--primary`, `--muted`…) más los semánticos (`--success*`, `--warning*`, `--destructive-border`, `--destructive-suave`/`-texto`, `--accent-border`, `--info*`, `--codigo*`, `--sidebar*`, `--chart-1..5`, `--sombra-*`, `--duracion-*`) y los de 0.5: los acentos de la paleta (`--acento`, `--acento-texto`, `--acento-2`, `--acento-2-texto`, `--acento-3` y sus `-suave`), `--texto-terciario`, `--chart-base`, `--chart-destacado`, `--borde-tarjeta`, `--brillo-tarjeta` y `--sombra-elevada`; en `@theme`, `--spacing-control` (`h-control`, 32 px) y `--text-titulo` / `--text-titulo-pagina`. Si copias componentes animados (sidebar, tabla, KPI, gráficos, progreso, copiar), instala también `motion` y envuelve la app con `ProveedorMovimiento` (ya incluido en `Providers`).
2. Envuelve la app con [`Providers`](src/components/providers.tsx) (tema + diseño + `AparienciaProvider` para la paleta y el tono oscuro + iconos duotono + toasts + tooltips), pon `ScriptDiseno` en el `<head>` y carga las fuentes (Inter + JetBrains Mono) como en [`src/app/layout.tsx`](src/app/layout.tsx).
3. Asegura el alias `"@/*": ["./src/*"]` en `tsconfig.json`.

**Alternativa manual (todo de una vez):** copia `src/components/` y `src/lib/` completos a tu `src/`, e instala tú mismo `@base-ui/react @phosphor-icons/react class-variance-authority cn next-themes motion uqr@0.1.3` (+ `tw-animate-css` como dev dependency).

El registro que usa la CLI (`registry/registry.json`) se genera a partir de los imports reales de cada componente y **no está en git**: lo crean `npm install`/`npm ci` (`prepare`) y `npm run registry:build`. Con `npx github:…` o `npm install github:…` se genera al instalar; en un clon sin instalar, la CLI lo calcula en memoria.

### Verificar tu app: `khipu-ds verificar`

Guardas de diseño para la app **consumidora**. Sale con `1` y `archivo:línea` si hay violaciones nuevas y con `2` si los argumentos o la baseline son inválidos. Cómo invocarlo: con el kit instalado, `pnpm exec khipu-ds verificar …` o `npm exec --no -- khipu-ds verificar …` (el `--no` evita que npm baje un paquete homónimo del registro público: `khipu-ds` **no está publicado en npm**); sin instalarlo, `npx github:bacsystem/khipu-design-system#vX.Y.Z verificar …` (fija una etiqueta) o `node cli/khipu.mjs verificar …` desde un clon. Nunca `npx khipu-ds`.

```bash
khipu-ds verificar tipografia alturas estilos iconos --dir src --baseline ds-baseline.json
khipu-ds verificar --dir src --baseline ds-baseline.json --inicializar   # una vez: congela la deuda actual
khipu-ds verificar --dir src --baseline ds-baseline.json --podar         # tras arreglar: la baseline baja
khipu-ds verificar --baseline ds-baseline.json --mover src/viejo.tsx src/nuevo.tsx   # tras renombrar un archivo
```

`--base` es un alias de `--baseline`; `--help` lista las opciones. Una carpeta que se llame como un grupo (`estilos`) se pasa como `--dir ./estilos`.

| Grupo | Reglas |
|---|---|
| `tipografia` | `tamano-suelto` (`text-[13px]`), `tamano-tailwind` (`text-sm`…`text-4xl`, también con variante: `md:text-lg`), `mayusculas`, `tracking-ancho` |
| `alturas` | `h-N`/`size-N` (salvo `h-auto`/`h-control`) en `cn(RECETA, "…")` y en `className` de `Button`/`Boton`/`Input`/`Entrada`/`SelectTrigger`/`SelectCampo`/`Toggle`/`Buscador`/`GrupoEntrada`. Cuenta también tras `data-*`, `aria-*`, `has-*`, `group-*`, `peer-*`, `supports-*`, `[@…]`, `[.foo_&]` y las arbitrarias sin `&` (`[.activo]:`), que apuntan al propio control. No cuenta lo que va a otro elemento o a un pseudo-elemento entre corchetes: descendiente, hijo o hermano (`[&_svg]:size-4`, `*:h-7`, `[&~p]:h-9`, `[&::after]:h-1`) |
| `estilos` | `valor-arbitrario` (`prefijo-[…]` y `prefijo-(--var)` de color, tamaño, espaciado, radio, sombra, z, duración, `leading`/`grid-cols`/`font`/`opacity`/`scale`…, y propiedades `[animation-duration:1.6s]`; incluye nombres CSS como `bg-[red]`; se admiten las variables CSS que define el kit (`duration-(--duracion-rapida)`, `w-(--spacing-control)`; se leen de `tokens.css`/`theme.css`) y las que inyectan base-ui/radix, `w-(--anchor-width)`, `h-(--active-tab-height)`), `color-literal` (hex de 6/8 dígitos, hex de 3/4 como valor de `fill`/`color`/`background…`, y `rgb/hsl/hwb/lab/lch/oklab/oklch(`), `paleta` (`bg-blue-500`, `text-white`, `bg-black/50`…), `z-index` (`z-*`), `sombra` (fuera de `xs/sm/md/lg/tarjeta/elevada`), `radio` (fuera de `md/lg/xl/full/none`), `duracion` (`duration-N`), `style-inline` (`style={{}}` con alguna propiedad que no sea `--variable`, y `style={objeto}`), `font-mono-monto` |
| `iconos` | `paquete`: importar de `lucide-react`, heroicons, react-icons, tabler… (opt-in: sin grupos se corren `tipografia`, `alturas` y `estilos`) |

- **Qué se revisa:** `.ts/.tsx/.js/.jsx/.mjs/.cjs` bajo `--dir` (por defecto `src`). Se ignoran `node_modules`, `.next`, `dist`, `build`, `coverage`, `__tests__`, `__mocks__`, `mocks`, `tests`, `test`, `e2e`, `*.test.*`, `*.spec.*`, `*.d.ts` y `*.stories.*`; `--ignorar a b` añade nombres (admite `*`) y `--incluir mocks` revisa algo ignorado. Los comentarios (también los JSX) no cuentan, y `/*` o `//` dentro de un string (`accept="image/*"`) no se toman por comentario. Va por línea y no entiende el código: `shadow`/`rounded` a secas solo cuentan dentro de un string, y un hex corto como `#123` o `href="#add"` no es un color. Una app de ~400 archivos tarda menos de un segundo.
- **Archivos copiados del kit:** en un archivo bajo `src/components/` o `src/lib/` que tenga un original en la misma ruta del kit, `verificar` descuenta lo que sigue igual que en ese original (misma regla, coincidencia y texto de la línea) y avisa cuántos hallazgos no cuenta; lo que añadas o cambies sí cuenta. La comparación es contra la versión del kit que ejecutas: verifica con la misma con la que copiaste (p. ej. `npx github:bacsystem/khipu-design-system#vX.Y.Z verificar`) o vuelve a copiar con `add <componente> --force`, que sobrescribe tus cambios en esos archivos.
- **Exenciones:** solo en forma de **comentario** en la misma línea: `// estilos-ok`, `{/* estilos-ok */}` o, por regla, `// estilos-ok: paleta, z-index`. Un `estilos-ok` dentro de un string no vale. La exención no oculta el hallazgo: se **cuenta**, aparece en el resumen («N con exención») y, con baseline, se guarda como `estilos/paleta (exenta)` con la misma regla de solo bajar (una exención nueva falla). Sin baseline no hay dónde registrarlas y solo se informan.
- **`font-mono` en montos:** el kit no puede saber qué es un monto, así que `font-mono-monto` solo corre con `--monto <regex>` (p. ej. `--monto 'formatCurrency\(|S/'`; en una baseline hecha con `--monto`, pásalo siempre, también al podar). Cada `font-mono` se evalúa por separado contra **su** etiqueta entera (atributos antes y después de `className`: `value={formatCurrency(x)}`, `placeholder="S/ 0.00"`) y su contenido hasta el siguiente `<`. **Límite:** un monto que llega por prop (`<StatCard value={formatCurrency(x)} />`, cuyo componente aplica `font-mono`) no se puede detectar desde fuera.
- **`contraste`** (`npm run check:contraste`) verifica los tokens del propio kit, no el código de una app, y no forma parte de `verificar`.
- **Baseline (`--baseline <json>`):** `{ "version": 1, "violaciones": { "<archivo>": { "<grupo/regla>": { "<coincidencia>": <cantidad> } } } }`. Las rutas son **relativas al archivo de baseline** (la misma baseline vale corriendo desde la raíz del monorepo o desde la app). Cuenta por archivo + regla + coincidencia (no por línea), así que mover código no rompe nada. Falla si una cantidad **sube** o aparece una clave nueva. Las entradas que ya no se alcanzan solo avisan, salvo con `--estricto`. `--podar` y `--estricto` solo consideran lo que esa corrida pudo ver (los archivos bajo `--dir`, los grupos pedidos y `font-mono-monto` solo con `--monto`): `verificar tipografia --podar` conserva la deuda de `estilos`. `--podar` nunca añade; `--inicializar` la crea y se niega si ya existe, para que solo pueda bajar. **Renombrar un archivo o una carpeta:** `git mv` y luego `--mover <de> <a>` (renombra el prefijo de todas las entradas; o edita las claves del JSON).
- **Integración típica:** `"lint:ds": "khipu-ds verificar tipografia alturas estilos iconos --dir src --baseline ds-baseline.json --monto 'formatCurrency\\(|S/'"` (un script de `package.json` usa el binario local, no `npx`).

## Instalarlo como paquete (desde 0.3.0)

La alternativa a copiar archivos: depender del design system y recibir sus cambios subiendo de versión. No está publicado en npm (`"private": true`, a propósito: publicar lo decide el dueño del repo), así que se instala **desde GitHub, fijado a un tag**:

```bash
npm install github:bacsystem/khipu-design-system#vX.Y.Z   # el tag de la última versión
```

Cambia `vX.Y.Z` por el tag más reciente de [Releases](https://github.com/bacsystem/khipu-design-system/releases).

npm clona el tag, instala sus devDependencies y corre `prepare`, que compila el paquete (`scripts/build-paquete.mjs` → `dist/`). Requisitos del proyecto consumidor: **Next.js 15.5+ o 16, React 19, Tailwind v4** y los peers `@base-ui/react` y `next-themes` (peerDependencies, no dependencias: una segunda copia de base-ui o de next-themes rompería sus contextos); `lucide-react` ya no es peer desde 0.6.0 (el paquete no lo importa; las props de icono aceptan cualquier componente, también los de Lucide si ya los usas). `motion` y `@phosphor-icons/react` sí vienen como dependencias del paquete. No hace falta `transpilePackages`: el paquete trae ESM ya compilado y `.d.ts`. **pnpm 10 o posterior:** bloquea los scripts de ciclo de vida de las dependencias, también las de git, así que `prepare` no corre y faltarían `dist/` y `registry/registry.json`; apruébalo (`pnpm approve-builds`, o `onlyBuiltDependencies: ["khipu-design-system"]` en `pnpm-workspace.yaml`). Con pnpm 9 y npm corre solo.

**CSS** — una sola línea en tu `globals.css`, después de Tailwind:

```css
@import "tailwindcss";
@import "khipu-design-system/styles.css";

/* opcional: tu marca encima, redefiniendo los tokens en :root Y en .dark */
:root { --primary: #0f5c5e; }
.dark { --primary: #5cc8c2; }
```

`styles.css` trae `tw-animate-css`, las variantes `data-open`/`data-closed`/… de shadcn (copiadas en el build: no hace falta instalar `shadcn`), los tokens (`tokens.css`), el tema (`theme.css`) y los `@source` que hacen que **tu** Tailwind genere las clases de los componentes compilados (Tailwind no escanea `node_modules` por su cuenta). `tokens.css` y `theme.css` también se exportan sueltos. Las fuentes no van en el paquete: define `--font-sans` y `--font-mono` (Inter y JetBrains Mono con `next/font` en `<html>`, como en [`src/app/layout.tsx`](src/app/layout.tsx), que las sirve con `next/font/local` desde [`src/app/fonts`](src/app/fonts) para que el build no dependa de la red; esos archivos no van en el paquete, así que cópialos al repo de tu app o toma los mismos de `@fontsource-variable/*`). Para que el diseño, la paleta y el tono oscuro guardados se apliquen sin parpadeo al cargar, pon `ScriptDiseno` en el `<head>`.

**Imports** — un subpath por componente, igual que la carpeta en `src/components/`:

```tsx
import { Button, buttonVariants } from "khipu-design-system/ui/button";
import { Dialog, DialogContent } from "khipu-design-system/ui/dialog";
import { Alerta } from "khipu-design-system/feedback/alerta";
import { Campo } from "khipu-design-system/formularios/campo";
import { Tabs } from "khipu-design-system/navegacion/tabs"; // con children/paneles monta paneles; sin ellos es una tira sola
import { PieTabla } from "khipu-design-system/patrones/pie-tabla";
import { TablaDatos } from "khipu-design-system/datos/tabla-datos";
import { TablaListado } from "khipu-design-system/datos/tabla-listado"; // tarjetaMovil, anchoMinimo, pie, filaActiva, claveAlmacenamiento
import { ACCION_PRINCIPAL, CAMPO } from "khipu-design-system/lib/estilos";
import { cn } from "khipu-design-system/utils";
import { Providers } from "khipu-design-system/providers";
import { AparienciaProvider, useApariencia } from "khipu-design-system/apariencia";
import { PALETAS, TONOS_OSCURO } from "khipu-design-system/apariencia-opciones";
```

- Cada módulo conserva su `"use client"`: los que usan hooks o callbacks son componentes cliente; `ui/button` (y `buttonVariants`), `ui/input`, `ui/card`, `feedback/alerta`, etc. no lo llevan y se pueden usar —y llamar— desde un Server Component.
- **`nav/*` es un export aparte** (shell, sidebar, top bar, selector de contexto, menú de usuario, mobile nav, theme toggle): dependen del router de Next (`next/link`, `usePathname`) y de `next-themes`, y una app suele tener su propio shell. Están disponibles, pero no son parte del núcleo estable: si tu app ya tiene su navegación, no los importes. `navegacion/paleta` también usa `useRouter`. **Con Next 16 y `cacheComponents`**, `SidebarNav`, `TopBar`, `MobileNav`, `BarraInferior` y `navegacion/tabs-ruta` (`TabsRuta`) usan `usePathname` y deben ir (ellos o su padre) dentro de `<Suspense>`; sin él, `next build` falla en las rutas dinámicas con «usePathname() in a Client Component outside of <Suspense>». Sin `cacheComponents` (el caso por defecto) no hace falta.
- No hay un `index` que lo exporte todo, a propósito: un barrel mezclaría módulos cliente y servidor y obligaría al bundler a cargar todos los componentes.

**Mantenerlo** — `npm run verify:next15` corre en CI (job `next15`) en cada PR y antes de cada release; en local es una comprobación opcional: instala `next@15.5.31` sin guardarlo (`npm i --no-save`), compila y verifica el paquete y corre los tests, porque el repo solo desarrolla con Next 16 y el peer promete también 15.5 (el portal sigue ahí); después restaura con `npm ci` (en local; en CI el runner se descarta). `npm run build:paquete` compila a `dist/`; `npm run verify:paquete` compila y falla si un componente de `src/` no tiene subpath en `exports`, si un subpath no resuelve a su `.js` y su `.d.ts`, si un módulo no carga o si el CSS apunta a algo que no existe. Una carpeta nueva en `src/components/` necesita su entrada `"./<carpeta>/*"` en `package.json`. La receta para migrar el portal de khipu está en [`docs/adopcion-en-el-portal.md`](docs/adopcion-en-el-portal.md).

## Publicar una versión

Las versiones se publican solas al llegar a `main`; no se crean tags a mano.

1. En un PR de release aparte (receta paso a paso en [`CONTRIBUTING.md`](CONTRIBUTING.md#publicar-una-versión-pr-de-release)): sube `version` en `package.json`, ejecuta `node scripts/changelog.mjs release` (junta los fragmentos de `changelog.d/` en la sección `## [X.Y.Z] - YYYY-MM-DD` de `CHANGELOG.md` y los borra) y `npm run docs:build` (regenera las listas de componentes). Los PR de funcionalidad no tocan `CHANGELOG.md` ni la versión: añaden su fragmento.
2. Al hacer merge a `main`, `.github/workflows/release.yml` mira si existe el tag `vX.Y.Z`. Si no existe, vuelve a pasar la CI completa (`ci.yml`, incluido `verify:next15`) y, solo si pasa, crea el tag anotado `vX.Y.Z` sobre el commit del push (mensaje `vX.Y.Z: <título del PR> (#N)`) y la release de GitHub con las notas = esa sección del CHANGELOG. Es «Latest» solo si es la versión más alta; si el tag y la release ya existen, no hace nada. Si falta la sección, no tiene fecha o quedan fragmentos sin juntar en `changelog.d/`, el workflow falla antes de la CI y no se crea nada.
3. Recuperación: si el run falla o no llegó a correr, se re-ejecuta (Actions → Release → «Re-run all jobs», o un nuevo push a `main`). Si el tag existe pero no la release, el run solo crea la release. Limitación: GitHub guarda un único run pendiente por grupo de concurrencia; si dos pushes que suben versión llegan mientras otro run está activo, se descarta el pendiente más antiguo y su versión no se publica sola: re-ejecuta el run de ese commit.

## Estructura

```
src/
├── app/globals.css          importa Tailwind + styles/
├── styles/tokens.css        tokens claro/oscuro (:root, .dark) y diseños (html[data-diseno]), CSS plano
├── styles/theme.css         @custom-variant dark + @theme inline + @layer base + «reducir movimiento» (Tailwind v4)
├── app/layout.tsx           Inter + JetBrains Mono, ScriptDiseno, Providers
├── app/(docs)/              documentación: una página por componente (componentes/), empezar/ y fundamentos/
├── app/_docs/               catálogo, menú y plantillas de la documentación
├── app/ejemplos/            aplicación de ejemplo con el shell completo
├── components/              inventario por carpeta más abajo (generado)
├── components/providers.tsx ThemeProvider + DisenoProvider + AparienciaProvider + IconContext + ProveedorMovimiento + ToastProvider + TooltipProvider
├── components/diseno.tsx    DisenoProvider · useDiseno (+ disenos.ts, script-diseno.tsx) — ver docs/design-system.md «Diseños»
├── components/apariencia.tsx AparienciaProvider · useApariencia (paleta y tono oscuro) — ver docs/design-system.md «Apariencia»
├── components/apariencia-opciones.ts PALETAS · TONOS_OSCURO · claves de localStorage · código del script sin parpadeo
└── lib/                     utilidades, recetas (`estilos`) y lógica sin UI (inventario y notas por módulo, abajo)

cli/khipu.mjs                CLI (list · add · verificar) para copiar componentes a otro proyecto — ver §Usarlo en tu proyecto
registry/registry.json       generado (no está en git) por scripts/build-registry.mjs; lo crean `prepare` y `npm run registry:build`
changelog.d/                 un fragmento por PR; el PR de release los junta en CHANGELOG.md (ver CONTRIBUTING.md)
```

### Componentes

Inventario generado desde `src/` (no se edita a mano: `npm run docs:build`; la CI lo comprueba). Las notas de cada componente están en [`docs/design-system.md`](docs/design-system.md).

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

#### Notas por módulo (escritas a mano, una línea por módulo)

Lo que el inventario no dice: qué exporta cada módulo con nombre propio. Si añades un módulo con exports no obvios, suma tu línea aquí (cada una es una línea aparte para no chocar con las de otros PR).

- `lib/estilos`: recetas de clases (`TARJETA`, `CAMPO`, `ACCION_PRINCIPAL`…).
- `lib/formato`: fechas es/en y montos, zona `America/Lima`.
- `lib/navegacion`: `esClickSimple`, `itemActivo`, `indiceActivoRuta`.
- `lib/rail`: preferencia del rail del sidebar (`localStorage`).
- `lib/iconos`: `IconoComponente` y los pesos de icono.
- `lib/ordenar`: `ordenarFilas`.
- `lib/exportar`: CSV e impresión.
- `lib/escala-grafico`: marcas del eje Y de los gráficos.
- `lib/decimal`: texto a número y número a texto de los campos decimales.
- `nav/rail`: `BotonRail`.
- `formularios/casilla`: `Casilla` e `Interruptor`.
- `feedback/toast`: `toast` imperativo y `useToast()`.
- `feedback/progreso`: lineal y circular.
- `datos/tabla-datos`: selección múltiple y acciones masivas.
- `datos/tabla-listado`: buscador, columnas visibles, CSV e impresión.
- `datos/kpi`: `Kpi` y `Sparkline`.
- `datos/grafico`: barras (también apiladas), líneas con área y guiones, dona y anillos.

## Cómo armar el shell

```tsx
// src/app/(privado)/layout.tsx — Server Component
import { Shell } from "@/components/nav/shell";
import { TopBar, ACCION_PRINCIPAL } from "@/components/nav/top-bar";
import { MobileNav } from "@/components/nav/mobile-nav";
import { SidebarApp } from "./sidebar-app"; // tu componente CLIENTE con rutas, iconos y handlers

export default function Layout({ children }) {
  return (
    <Shell
      sidebar={<SidebarApp />}
      topBar={
        <TopBar
          migas={[{ prefijo: "/documentos", seccion: "Operación", pagina: "Documentos" }]}
          pills={[{ texto: "Entorno de pruebas", tono: "aviso" }]}
          menuMovil={<MobileNav><SidebarApp /></MobileNav>}
          buscador={{ placeholder: "Buscar…", atajo: "⌘K" }}
          acciones={<button className={ACCION_PRINCIPAL}>Nuevo documento</button>}
        />
      }
    >
      {children}
    </Shell>
  );
}
```

**Tablet y móvil.** Con `rail="auto"` el sidebar se pliega a 64 px (solo iconos, con tooltips) entre 768 y 1279 px; el botón de su cabecera lo expande y la elección se recuerda en `localStorage`. En el móvil (≤ 767 px) no hay sidebar: la `BarraInferior` recibe las entradas como datos, una entrada «Más» con el menú completo y, si quieres, una acción flotante. Con la barra no hace falta la hamburguesa: omite `menuMovil` (y, si la página pinta su propio título, `migaComoTitulo={false}`).

```tsx
<Shell
  rail="auto"
  sidebar={<SidebarApp />}
  barraInferior={<BarraInferiorApp />} // cliente: <BarraInferior items={…} mas={{ etiqueta: "Más", contenido: <SidebarApp /> }} accion={{ href: "/ventas/nueva", etiqueta: "Nueva venta", icono: PlusIcon }} />
  topBar={<TopBar migas={MIGAS} migaComoTitulo={false} />}
>
```

Para que no parpadee, `ScriptDiseno` va en el `<head>` (copia la preferencia a `<html data-rail>` antes del primer pintado) y, para que la barra respete la zona segura de iOS, el `viewport` lleva `viewportFit: "cover"`. Si usas la CLI (`khipu add`), la variante `rail:` vive en `styles/theme.css`: copia también ese bloque. El `ScriptDiseno` y el `viewport` están en [`src/app/layout.tsx`](src/app/layout.tsx); el shell con rail, en [`src/app/ejemplos/layout.tsx`](src/app/ejemplos/layout.tsx) y [`barra-inferior-app.tsx`](src/app/ejemplos/barra-inferior-app.tsx).

`SidebarApp` (ver [`src/app/ejemplos/sidebar-app.tsx`](src/app/ejemplos/sidebar-app.tsx)) compone `SidebarContent` con `LogoMarca`, `SelectorContexto`, los grupos de `SidebarNav` y `MenuUsuario`.

> **Regla del App Router:** los iconos y los callbacks son funciones y no pueden pasarse desde un Server Component a uno cliente. Defínelos en un componente `"use client"`. Migas y pills son datos planos y pueden vivir en el layout de servidor.

## Convenciones

- **Tema**: `next-themes` con `attribute="class"`; el selector Claro / Oscuro / Sistema vive en `MenuUsuario`.
- **Color por token**, nunca hex ni paleta de Tailwind en componentes. Verde = OK/activo, ámbar = provisional, rojo = error/destructivo, neutro = en proceso/inactivo.
- **Mono para datos** (ids, códigos, montos, fechas) con `tabular-nums`.
- **Top bar**: la miga es el `h1`; máximo dos acciones secundarias + una principal. La acción principal es casi negra (clara en oscuro); el color de la paleta vive en superficies.
- **Iconos** Phosphor duotono sin fondo; relleno en el activo. El color dice el significado.
- **Próximamente**: lo que aún no existe se muestra deshabilitado con `title="…: próximamente"`, nunca se oculta ni se simula.
- **Feedback**: `toast.ok/aviso/error/info/promise` (importable y llamable desde cualquier función, no solo componentes; `useToast()` devuelve el mismo objeto) para confirmaciones globales; `Alerta` para avisos de página; `Aviso` dentro de diálogos; `ConfirmacionEnLinea` en filas; `DialogoConfirmacion` solo cuando afecta a varios registros.
- **Gráficos**: máximo 5 series en orden fijo (`--chart-1..5`), un solo eje, leyenda solo con ≥ 2 series, texto en tokens de texto. Con una serie, las barras van en `--chart-base` y la destacada (`destacado`) en `--chart-destacado`, el acento de la paleta. En oscuro los pasos están validados para daltonismo y contraste.
- **Un solo `display` por contenedor**; popups al ancho de su disparador; `min-w-0` en contenedores flex/grid.

## Licencia

MIT.
