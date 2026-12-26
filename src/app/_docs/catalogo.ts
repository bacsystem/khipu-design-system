/**
 * El catálogo del sitio de documentación: alimenta el menú, la Introducción y ⌘K. Una entrada se activa sola al crear su
 * `page.tsx` (ver `paginas.ts`): aquí no hay que tocar nada. El orden de grupos y entradas es el del menú.
 */
export type IdGrupo =
  | "empezar"
  | "fundamentos"
  | "botones"
  | "formularios"
  | "fechas"
  | "datos"
  | "feedback"
  | "superposiciones"
  | "navegacion"
  | "contenido"
  | "app-shell"
  | "ejemplos";

export type Entrada = { slug: string; titulo: string; descripcion: string; href: string };
export type Grupo = { id: IdGrupo; titulo: string; entradas: Entrada[] };

/** `[slug, título, descripción]`. */
type Fila = [string, string, string];

function grupo(id: IdGrupo, titulo: string, filas: Fila[], base = "/componentes"): Grupo {
  return { id, titulo, entradas: filas.map(([slug, titulo, descripcion]) => ({ slug, titulo, descripcion, href: `${base}/${slug}` })) };
}

const EMPEZAR = grupo(
  "empezar",
  "Empezar",
  [
    ["introduccion", "Introducción", "Qué incluye el sistema y dónde está cada componente."],
    ["instalacion", "Instalación", "Con el CLI, como paquete npm o copiando los archivos."],
    ["temas", "Temas y apariencia", "Paletas, tonos oscuros, diseños y tipografías."],
  ],
  "/empezar",
);
// La Introducción es la raíz del sitio.
EMPEZAR.entradas[0].href = "/";

export const CATALOGO: Grupo[] = [
  EMPEZAR,
  grupo(
    "fundamentos",
    "Fundamentos",
    [
      ["colores", "Colores", "Los tokens de color y sus pares de contraste."],
      ["tipografia", "Tipografía", "La escala de tamaños y las fuentes."],
      ["alturas", "Alturas y espaciado", "Una sola altura para los controles, radios y separaciones."],
      ["iconos", "Iconos", "La familia de iconos y cuándo cambia su peso."],
      ["movimiento", "Movimiento", "Duraciones, curvas y «reducir movimiento»."],
    ],
    "/fundamentos",
  ),
  grupo("botones", "Botones y acciones", [
    ["button", "Button", "El botón base, con sus variantes y tamaños."],
    ["boton-async", "BotonAsync", "Un botón que muestra el progreso de su acción y evita el doble envío."],
    ["boton-copiar", "BotonCopiar", "Copia un texto al portapapeles y lo confirma."],
    ["boton-dividido", "BotonDividido", "Una acción principal con un menú de alternativas."],
    ["grupo-botones", "GrupoBotones", "Un control segmentado para elegir una o varias opciones."],
    ["grupo-acciones", "GrupoAcciones", "Las acciones de una fila o una tarjeta, juntas."],
    ["toolbar", "Toolbar", "Barra de herramientas con un solo tabulador y flechas."],
    ["menu-acciones", "MenuAcciones", "El menú «⋯» con las acciones de un registro."],
    ["boton-cerrar", "BotonCerrar", "La equis para cerrar o descartar."],
    ["boton-google", "BotonGoogle", "Inicio de sesión con Google."],
    ["kbd", "Kbd", "Una tecla o un atajo de teclado."],
  ]),
  grupo("formularios", "Formularios", [
    ["campo", "Campo", "Etiqueta, ayuda y error de un control."],
    ["entrada", "Entrada", "El campo de texto."],
    ["area-texto", "Área de texto", "Texto de varias líneas, que crece y cuenta caracteres."],
    ["select", "Select", "Elegir una opción de una lista."],
    ["combobox", "Combobox", "Buscar y elegir una o varias opciones."],
    ["autocomplete", "Autocomplete", "Texto libre con sugerencias."],
    ["buscador", "Buscador", "El campo para filtrar una lista."],
    ["casilla", "Casilla y grupo", "Marcar una opción o varias."],
    ["opciones", "Opciones", "Elegir una entre pocas, a la vista."],
    ["interruptor", "Interruptor", "Activar o desactivar al momento."],
    ["deslizador", "Deslizador", "Elegir un valor en un rango."],
    ["stepper", "Stepper", "Un número que sube y baja de paso en paso."],
    ["contrasena", "Contraseña", "Campo de contraseña con la opción de verla."],
    ["codigo", "Código", "El código de verificación, dígito a dígito."],
    ["archivos", "Archivos", "Zona para soltar o elegir archivos."],
    ["grupos-campos", "Grupos de campos y de entrada", "Campos relacionados y controles con prefijo o sufijo."],
    ["chip-quitable", "Chip quitable", "Un valor elegido que se puede quitar."],
  ]),
  grupo("fechas", "Fechas y números", [
    ["fecha", "Fecha", "Escribir o elegir una fecha."],
    ["hora", "Hora", "Escribir o elegir una hora."],
    ["fecha-hora", "Fecha y hora", "Los dos datos en un solo campo."],
    ["mes", "Mes", "Elegir mes y año."],
    ["rango-fechas", "Rango de fechas", "Desde y hasta, con atajos."],
    ["calendario", "Calendario", "La cuadrícula de días."],
    ["monto", "Monto", "Un importe con su moneda."],
    ["decimal", "Decimal", "Un número con decimales sin ambigüedad."],
  ]),
  grupo("datos", "Datos", [
    ["tabla", "Tabla", "La tabla base."],
    ["tabla-datos", "TablaDatos", "Tabla con orden, selección y paginación en el cliente."],
    ["tabla-listado", "TablaListado", "Listado con buscador, filtros, columnas visibles, exportación y paginación en el cliente."],
    ["lista-datos", "Lista de datos", "Los campos de un registro, en pares."],
    ["paginacion", "Paginación y pie de tabla", "Moverse entre páginas y elegir cuántas filas ver."],
    ["graficos", "Gráficos", "Barras, líneas, dona y anillos."],
    ["metricas", "Métricas y KPI", "Las cifras clave con su tendencia."],
    ["timeline", "Timeline", "Lo que pasó, en orden."],
    ["numero-animado", "Número animado", "Una cifra que cuenta hasta su valor."],
  ]),
  grupo("feedback", "Feedback", [
    ["alerta", "Alerta", "Un aviso dentro de la página."],
    ["banner", "Banner", "Un aviso a todo lo ancho."],
    ["toast", "Toast", "Un mensaje breve que confirma una acción."],
    ["tooltip", "Tooltip", "La ayuda al pasar o enfocar un control."],
    ["progreso", "Progreso", "Cuánto falta."],
    ["spinner", "Spinner", "Algo está cargando."],
    ["skeleton", "Skeleton", "El hueco de lo que todavía no llegó."],
    ["estado-vacio", "Estado vacío", "No hay nada todavía, y qué hacer."],
    ["pill", "Pill, badge e indicador", "Estados y contadores pequeños."],
    ["cuenta-regresiva", "Cuenta regresiva", "El tiempo que queda."],
  ]),
  grupo("superposiciones", "Superposiciones", [
    ["dialog", "Dialog", "Una ventana sobre la página."],
    ["dialogo-confirmacion", "Diálogo de confirmación", "Confirmar antes de una acción que no se deshace."],
    ["confirmacion-en-linea", "Confirmación en línea", "Confirmar sin salir de la fila."],
    ["drawer", "Drawer", "Un cajón que sube desde abajo."],
    ["sheet", "Sheet", "Un panel que entra desde un borde de la pantalla."],
    ["panel-lateral", "Panel lateral", "El detalle de un registro, al lado."],
    ["popover", "Popover", "Contenido flotante junto a un control."],
    ["hover-card", "Hover card", "Una vista previa al pasar por un enlace."],
    ["menu", "Menú", "Una lista de acciones desplegable."],
    ["aviso-responsivo", "Aviso responsivo", "Diálogo en escritorio y cajón en el móvil."],
    ["paleta", "Paleta ⌘K", "Buscar y ejecutar con el teclado."],
  ]),
  grupo("navegacion", "Navegación", [
    ["tabs", "Tabs", "Pestañas dentro de una página."],
    ["tabs-ruta", "Tabs de ruta", "Pestañas que son rutas."],
    ["pasos", "Pasos", "El avance de un proceso."],
    ["acordeon", "Acordeón", "Secciones plegables de una misma tarjeta."],
    ["colapsable", "Colapsable", "Mostrar u ocultar un bloque."],
    ["indice-secciones", "Índice de secciones", "Saltar entre las partes de una página larga."],
    ["breadcrumb", "Breadcrumb", "La ruta hasta la página actual."],
  ]),
  grupo("contenido", "Contenido", [
    ["card", "Card", "La tarjeta base."],
    ["tarjeta-destacada", "Tarjeta destacada", "Una tarjeta que llama la atención."],
    ["tarjeta-enlace", "Tarjeta enlace", "Una tarjeta que lleva a otra página."],
    ["cabeceras", "Cabeceras", "De página, de sección y de diálogo."],
    ["separador", "Separador", "Una línea entre bloques."],
    ["scroll-area", "Scroll area", "Una zona que se desplaza."],
    ["avatar", "Avatar", "La imagen o las iniciales de una persona."],
    ["bloque-codigo", "Bloque de código", "Código con su botón de copiar."],
    ["qr", "QR", "Un código QR en SVG."],
    ["burbuja", "Burbuja y chip flotante", "Piezas para una escena ilustrada."],
    ["panel-quitable", "Panel quitable", "Una sección opcional que se puede quitar."],
    ["texto-escritura", "Texto escritura", "Palabras que se escriben y se borran."],
  ]),
  grupo("app-shell", "App shell", [
    ["shell", "Shell", "El esqueleto de la aplicación."],
    ["sidebar", "Sidebar", "El menú lateral y la marca."],
    ["rail", "Rail", "El menú plegado a solo iconos."],
    ["top-bar", "TopBar", "La barra superior."],
    ["barra-inferior", "Barra inferior", "La navegación del móvil."],
    ["menu-usuario", "Menú de usuario", "La cuenta, el tema y cerrar sesión."],
    ["selector-contexto", "Selector de contexto", "Cambiar de organización o espacio."],
    ["centro-notificaciones", "Centro de notificaciones", "La campana y su panel."],
    ["apariencia", "Selector de apariencia y diseño", "Elegir tema, paleta y diseño."],
  ]),
  grupo("ejemplos", "Ejemplos", [["facturacion", "Panel de facturación", "Una aplicación completa armada con el sistema."]], "/ejemplos"),
];

export const ENTRADAS: Entrada[] = CATALOGO.flatMap((g) => g.entradas);

export function buscarEntrada(slug: string): { grupo: Grupo; entrada: Entrada } {
  for (const grupo of CATALOGO) {
    const entrada = grupo.entradas.find((e) => e.slug === slug);
    if (entrada) return { grupo, entrada };
  }
  throw new Error(`No hay ninguna entrada «${slug}» en el catálogo`);
}
