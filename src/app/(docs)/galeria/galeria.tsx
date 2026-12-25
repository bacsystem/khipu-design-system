"use client";

import { BellIcon, DownloadSimpleIcon, EyeIcon, FileTextIcon, GlobeIcon, ListNumbersIcon, PackageIcon, PaletteIcon, PaperPlaneTiltIcon, PencilSimpleIcon, ProhibitIcon, RocketLaunchIcon, ShieldCheckIcon, SparkleIcon, TextBIcon, TextItalicIcon, TextUnderlineIcon, TrashIcon, TrayIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { TablaDatos, type Columna } from "@/components/datos/tabla-datos";
import { TablaListado, type ColumnaListado } from "@/components/datos/tabla-listado";
import { GraficoBarras, GraficoDona, GraficoLineas } from "@/components/datos/grafico";
import { Kpi } from "@/components/datos/kpi";
import { FilaMetricas, Metrica } from "@/components/patrones/metricas";
import { ListaDatos } from "@/components/datos/lista-datos";
import { Timeline } from "@/components/datos/timeline";
import { Alerta } from "@/components/feedback/alerta";
import { Banner } from "@/components/feedback/banner";
import { EstadoVacio } from "@/components/feedback/estado-vacio";
import { ProgresoCircular, ProgresoLineal } from "@/components/feedback/progreso";
import { Skeleton, SkeletonMetricas } from "@/components/feedback/skeleton";
import { Spinner } from "@/components/feedback/spinner";
import { toast } from "@/components/feedback/toast";
import { Tooltip } from "@/components/feedback/tooltip";
import { AreaTexto, Campo, Entrada, Formulario } from "@/components/formularios/campo";
import { Autocomplete } from "@/components/formularios/autocomplete";
import { Buscador } from "@/components/formularios/buscador";
import { CampoCodigo } from "@/components/formularios/campo-codigo";
import { Casilla, Interruptor } from "@/components/formularios/casilla";
import { Combobox } from "@/components/formularios/combobox";
import { Contrasena } from "@/components/formularios/contrasena";
import { Deslizador } from "@/components/formularios/deslizador";
import { EntradaFecha } from "@/components/formularios/entrada-fecha";
import { EntradaFechaHora } from "@/components/formularios/entrada-fecha-hora";
import { EntradaHora } from "@/components/formularios/entrada-hora";
import { EntradaDecimal } from "@/components/formularios/entrada-decimal";
import { EntradaMonto } from "@/components/formularios/entrada-monto";
import { EntradaMes } from "@/components/formularios/entrada-mes";
import { EntradaRangoFechas, type RangoFechas } from "@/components/formularios/entrada-rango-fechas";
import { GrupoCampos } from "@/components/formularios/grupo-campos";
import { GrupoCasillas } from "@/components/formularios/grupo-casillas";
import { GrupoEntrada } from "@/components/formularios/grupo-entrada";
import { GrupoOpciones } from "@/components/formularios/opciones";
import { SelectCampo } from "@/components/formularios/select-campo";
import { StepperNumerico } from "@/components/formularios/stepper-numerico";
import { ZonaArchivos } from "@/components/formularios/zona-archivos";
import { SelectorApariencia } from "@/components/nav/selector-apariencia";
import { SelectorDiseno } from "@/components/nav/selector-diseno";
import { Acordeon } from "@/components/navegacion/acordeon";
import { Colapsable } from "@/components/navegacion/colapsable";
import { DialogoConfirmacion } from "@/components/navegacion/dialogo-confirmacion";
import { MenuAcciones } from "@/components/navegacion/menu-acciones";
import { Paleta } from "@/components/navegacion/paleta";
import { PanelLateral } from "@/components/navegacion/panel-lateral";
import { Pasos, TarjetaPaso } from "@/components/navegacion/pasos";
import { Tabs } from "@/components/navegacion/tabs";
import { DemoAcciones } from "./demo-acciones";
import { DemoAvisos } from "./demo-avisos";
import { DemoBotonCerrar } from "./demo-boton-cerrar";
import { DemoEscena } from "./demo-escena";
import { DemoTarjetaEnlace } from "./demo-tarjeta-enlace";
import { DemoIndice } from "./demo-indice";
import { DemoMenuUsuario } from "./demo-menu-usuario";
import { DemoNotificaciones, DemoTabsRuta } from "./demo-navegacion-ruta";
import { BotonAsync } from "@/components/patrones/boton-async";
import { BotonGoogle } from "@/components/patrones/boton-google";
import { CabeceraPagina, EnlaceVolver } from "@/components/patrones/cabecera-pagina";
import { CabeceraSeccion } from "@/components/patrones/cabecera-seccion";
import { PanelQuitable } from "@/components/patrones/panel-quitable";
import { PillEstado } from "@/components/patrones/pill-estado";
import { NumeroAnimado } from "@/components/patrones/numero-animado";
import { TarjetaDestacada } from "@/components/patrones/tarjeta-destacada";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { GrupoBotones } from "@/components/ui/grupo-botones";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { IndicadorBadge } from "@/components/ui/indicador-badge";
import { Kbd } from "@/components/ui/kbd";
import { Popover, PopoverContent, PopoverHeader, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@/components/ui/toolbar";
import { ACCION_MASIVA, ACCION_MASIVA_PELIGRO, ACCION_PRINCIPAL, ACCION_SECUNDARIA, BOTON_PRIMARIO, BOTON_SECUNDARIO, ENTRADA, ETIQUETA_CAMPO, FOCO, pasoEntrada, TARJETA, TITULO_DISPLAY, TITULO_DISPLAY_SECCION } from "@/lib/estilos";
import { formatearMonto } from "@/lib/formato";
import { cn } from "@/lib/utils";

type Doc = { id: string; numero: string; cliente: string; total: number; estado: "ok" | "aviso" | "error" };
const DOCS: Doc[] = [
  { id: "1", numero: "F001-00000136", cliente: "Inversiones Andinas S.A.C.", total: 2000.01, estado: "ok" },
  { id: "2", numero: "F001-00000135", cliente: "María Quispe Huamán", total: 850, estado: "aviso" },
  { id: "3", numero: "F001-00000134", cliente: "Comercial Wari E.I.R.L.", total: 120, estado: "error" },
];
/** Un mes de emisión para el gráfico por día: días en 0, un pico el 18 y hoy (el 31) al final. */
const DIAS_DEL_MES = [0, 2, 3, 0, 1, 4, 2, 0, 3, 5, 2, 1, 0, 3, 4, 2, 6, 9, 3, 0, 2, 4, 1, 0, 3, 5, 2, 0, 1, 4, 3].map((emitidos, i) => ({ dia: i + 1, emitidos }));

const COLUMNAS: Columna<Doc>[] = [
  { id: "numero", titulo: "Documento", ordenable: true, className: "font-mono font-semibold" },
  { id: "cliente", titulo: "Cliente", ordenable: true },
  { id: "total", titulo: "Total", ordenable: true, alinear: "derecha", className: "font-mono", render: (d) => formatearMonto("PEN", d.total) },
  { id: "estado", titulo: "Estado", render: (d) => <PillEstado tono={d.estado}>{{ ok: "Aceptado", aviso: "Con obs.", error: "Rechazado" }[d.estado]}</PillEstado> },
  {
    id: "acciones",
    titulo: "",
    alinear: "derecha",
    render: () => (
      <MenuAcciones
        acciones={[
          { label: "Ver detalle", icon: EyeIcon, onClick: () => {} },
          {
            label: "Exportar",
            icon: DownloadSimpleIcon,
            hijos: [
              { label: "PDF", onClick: () => {} },
              { label: "XML", onClick: () => {} },
              { label: "CSV", onClick: () => {} },
              { label: "Descartar exportaciones", destructiva: true, separador: true, onClick: () => {} },
            ],
          },
          { label: "Cambiar estado", icon: PencilSimpleIcon, disabled: true, ayuda: "Cambio de estado: próximamente", hijos: [{ label: "Anulado", onClick: () => {} }] },
          { label: "Editar", icon: PencilSimpleIcon, disabled: true, ayuda: "Edición: próximamente" },
          { label: "Eliminar", icon: TrashIcon, destructiva: true, separador: true, onClick: () => {} },
        ]}
      />
    ),
  },
];

const ESTADO_DOC = { ok: "Aceptado", aviso: "Con obs.", error: "Rechazado" } as const;
/** Las mismas columnas para `TablaListado`: `texto` hace que se busque y exporte lo que se ve («Aceptado», «S/ 2,000.01»), no el dato crudo. */
const COLUMNAS_LISTADO: ColumnaListado<Doc>[] = COLUMNAS.map((c) =>
  c.id === "total"
    ? { ...c, texto: (d: Doc) => formatearMonto("PEN", d.total) }
    : c.id === "estado"
      ? { ...c, texto: (d: Doc) => ESTADO_DOC[d.estado] }
      : c.id === "numero"
        ? { ...c, ocultable: false } // «Fijo» en el selector de columnas
        : c,
);

/** Función suelta, fuera de cualquier componente: `toast` no necesita hooks. */
function guardarBorrador() {
  toast.aviso("Borrador guardado", "Se llamó a toast desde una función normal.");
}

const SECCION = cn(TARJETA, ENTRADA, "grid gap-4 px-5 py-4");

/** Casos de `GrupoEntrada`; los dos interruptores ponen todos en error o deshabilitados. */
function EjemploGrupoEntrada() {
  const [conError, setConError] = useState(false);
  const [sinEditar, setSinEditar] = useState(false);
  const [pais, setPais] = useState("+51");
  const error = (mensaje: string) => (conError ? mensaje : undefined);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-6">
        <Interruptor id="g-grupo-error" etiqueta="Grupos con error" checked={conError} onCheckedChange={setConError} />
        <Interruptor id="g-grupo-off" etiqueta="Grupos deshabilitados" checked={sinEditar} onCheckedChange={setSinEditar} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Campo id="g-grupo-ruc" etiqueta="RUC" ayuda="11 dígitos" error={error("El RUC no existe.")}>
          <GrupoEntrada
            accionFin={
              <Button size="xs" variant="ghost" disabled={sinEditar} onClick={() => toast.ok("Búsqueda de ejemplo", "Aquí se consultaría el padrón.")}>
                Buscar en SUNAT
              </Button>
            }
          >
            <Entrada id="g-grupo-ruc" mono inputMode="numeric" maxLength={11} defaultValue="20123456789" disabled={sinEditar} />
          </GrupoEntrada>
        </Campo>
        <Campo id="g-grupo-web" etiqueta="Sitio web" ayuda="Sin el protocolo" error={error("Ese sitio no responde.")}>
          <GrupoEntrada prefijo="https://" sufijo={<GlobeIcon className="size-4" />}>
            <Entrada id="g-grupo-web" placeholder="acme.example" disabled={sinEditar} />
          </GrupoEntrada>
        </Campo>
        <Campo id="g-grupo-serie" etiqueta="Número de serie" ayuda="La serie ya trae su prefijo" error={error("Ese número ya existe.")}>
          <GrupoEntrada prefijo="F001-">
            <Entrada id="g-grupo-serie" mono placeholder="00000136" disabled={sinEditar} />
          </GrupoEntrada>
        </Campo>
        <Campo id="g-grupo-telefono" etiqueta="Teléfono" ayuda="Con el código de país" error={error("Faltan dígitos.")}>
          <GrupoEntrada
            accionInicio={
              <SelectCampo
                id="g-grupo-pais"
                etiqueta="Código de país"
                mono
                disabled={sinEditar}
                opciones={[
                  { value: "+51", label: "+51" },
                  { value: "+56", label: "+56" },
                  { value: "+57", label: "+57" },
                ]}
                valor={pais}
                onCambio={setPais}
              />
            }
          >
            <Entrada id="g-grupo-telefono" inputMode="tel" placeholder="900 000 000" disabled={sinEditar} />
          </GrupoEntrada>
        </Campo>
      </div>
    </div>
  );
}

export function Galeria() {
  const [confirmar, setConfirmar] = useState(false);
  const [panel, setPanel] = useState(false);
  const [paleta, setPaleta] = useState(false);
  const [descuentoPct, setDescuentoPct] = useState<number | null>(12.5);
  const [piezas, setPiezas] = useState<number | null>(3);
  const [cantidadNum, setCantidadNum] = useState(5);
  const [monto, setMonto] = useState<number | null>(2360);
  const [montoPrueba, setMontoPrueba] = useState<number | null>(null);
  const [enviado, setEnviado] = useState<string | null>(null);
  const [montoVisible, setMontoVisible] = useState(true);
  const [montoExterno, setMontoExterno] = useState<number | null>(null);
  const [motivoApp, setMotivoApp] = useState<string | null>(null);
  const [ajuste, setAjuste] = useState<number | null>(-50);
  const [moneda, setMoneda] = useState("PEN");
  const [fecha, setFecha] = useState("2026-09-15");
  const [hora, setHora] = useState("09:30");
  const [turno, setTurno] = useState("");
  const [cita, setCita] = useState("2026-09-15T14:30");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cliente, setCliente] = useState<string | null>("20554198211");
  const [bandeja, setBandeja] = useState<"borradores" | "enviados">("borradores");
  const [tipo, setTipo] = useState<"01" | "03">("01");
  const [permisos, setPermisos] = useState<string[]>(["ver"]);
  const [enviando, setEnviando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaCampo, setBusquedaCampo] = useState("");
  const [cantidad, setCantidad] = useState<number | null>(3);
  const [peso, setPeso] = useState<number | null>(2.5);
  const [rango, setRango] = useState<RangoFechas>({ desde: "2026-09-01", hasta: "2026-09-15" });
  const [docsSeleccionados, setDocsSeleccionados] = useState<string[]>([]);
  const [docActivo, setDocActivo] = useState<string | undefined>("2");
  const [clave, setClave] = useState("");
  const [codigo, setCodigo] = useState("");
  const [vista, setVista] = useState<"lista" | "tarjetas">("lista");
  const [filtroEstados, setFiltroEstados] = useState<("aceptados" | "observados" | "anulados")[]>(["aceptados"]);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [descuento, setDescuento] = useState(15);
  const [periodo, setPeriodo] = useState("2026-09");
  const [rangoMonto, setRangoMonto] = useState<[number, number]>([200, 1500]);
  const [producto, setProducto] = useState("");
  const [operacion, setOperacion] = useState("0101");
  const [estados, setEstados] = useState<string[]>(["aceptado", "observado", "rechazado"]);
  const [sucursales, setSucursales] = useState<string[]>(["lima", "arequipa", "cusco", "piura"]);
  const [incoterm, setIncoterm] = useState("");
  const [drawer, setDrawer] = useState(false);
  const [negrita, setNegrita] = useState(false);
  const [cursiva, setCursiva] = useState(false);
  const [subrayado, setSubrayado] = useState(false);
  const [detalleTecnico, setDetalleTecnico] = useState(false);

  function simularEnvio() {
    setEnviando(true);
    setTimeout(() => setEnviando(false), 1800);
  }

  return (
    <>
      {/* ── Diseño, botones y tarjetas destacadas ─────────────────── */}
      <section className={SECCION} style={pasoEntrada(5)}>
        <CabeceraSeccion icon={PaletteIcon} titulo="Diseño, botones y tarjetas destacadas" subtitulo="selector de diseño · paleta y tono oscuro · títulos display · button · tarjeta destacada" conBorde={false} className="px-0 py-0" />
        {/* Escala display: solo en landing y páginas públicas. Aquí van en <p> para no meterse entre los títulos de la galería; en una landing son el h1 y los h2. */}
        <div className="grid gap-3">
          <span className="text-etiqueta font-medium text-muted-foreground">Títulos display (TITULO_DISPLAY 36→60 px · TITULO_DISPLAY_SECCION 28→42 px)</span>
          <p className={cn(TITULO_DISPLAY, "text-foreground")}>Interoperabilidad garantizada</p>
          <p className={cn(TITULO_DISPLAY_SECCION, "text-foreground")}>Todo lo que necesitas para emitir y cobrar a tiempo</p>
        </div>
        <div className="grid max-w-xs gap-1.5">
          <span className="text-etiqueta font-medium text-muted-foreground">Diseño</span>
          <SelectorDiseno />
          <SelectorApariencia />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button>Default</Button>
          <Button variant="suave">Suave</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button variant="suave" disabled title="Exportar: próximamente">
            Deshabilitado
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <TarjetaDestacada tono="neutro" icono={<FileTextIcon />} titulo="Tu primer documento" descripcion="Emítelo en modo de pruebas; no tiene validez tributaria." accion={<Button variant="suave">Emitir</Button>} />
          <TarjetaDestacada tono="info" icono={<SparkleIcon />} titulo="Novedad: reenvío masivo" descripcion="Reenvía a SUNAT todos los comprobantes observados con un clic." accion={<Button variant="suave">Ver más</Button>} />
          <TarjetaDestacada tono="ok" icono={<ShieldCheckIcon />} titulo="Certificado vigente" descripcion="Vence en 11 meses; te avisamos con 30 días de anticipación." />
          <TarjetaDestacada tono="aviso" icono={<BellIcon />} titulo="Plan por vencer" descripcion="Renueva antes del 30 de octubre para no interrumpir las emisiones." accion={<button type="button" className={BOTON_SECUNDARIO}>Renovar</button>} />
          <TarjetaDestacada
            tono="invertido"
            className="md:col-span-2"
            icono={<RocketLaunchIcon />}
            titulo="Pasa a producción"
            descripcion="Cuando tus series estén listas, activa el entorno de producción desde Empresa."
            accion={<button type="button" className={BOTON_SECUNDARIO}>Activar producción</button>}
          />
        </div>
      </section>

      {/* ── Acciones agrupadas ──────────────────────────────────── */}
      {/* Paso 5.5: entra entre las dos vecinas sin renumerar el resto. */}
      <DemoAcciones className={SECCION} style={pasoEntrada(5.5)} />

      {/* Paso 5.8: entra antes de Feedback sin renumerar el resto. */}
      <DemoBotonCerrar className={SECCION} style={pasoEntrada(5.8)} />
      {/* Paso 5.9: entra antes de Feedback sin renumerar el resto. */}
      <DemoTarjetaEnlace className={SECCION} style={pasoEntrada(5.9)} />

      {/* ── Feedback ─────────────────────────────────────────────── */}
      <section className={SECCION} style={pasoEntrada(6)}>
        <CabeceraSeccion icon={BellIcon} titulo="Feedback" subtitulo="toast · tooltip · alerta · skeleton · estado vacío · progreso · spinner · banner" conBorde={false} className="px-0 py-0" />
        {bannerVisible ? (
          <div className="-mx-5 -mt-4 overflow-hidden rounded-t-xl">
            <Banner tono="aviso" onCerrar={() => setBannerVisible(false)}>
              El certificado digital vence en 21 días — renuévalo antes de que se venza el plan actual.
            </Banner>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.ok("Serie guardada", "F002 ya acepta emisiones.")}>
            Toast ok
          </button>
          <button type="button" className={ACCION_SECUNDARIA} onClick={guardarBorrador}>
            Toast desde una función
          </button>
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => toast.error("No se pudo enviar", "SUNAT no respondió a tiempo.", { etiqueta: "Reintentar", onClick: () => {} })}>
            Toast error con acción
          </button>
          <button
            type="button"
            className={ACCION_SECUNDARIA}
            onClick={() => toast.promise(new Promise((r) => setTimeout(r, 1500)), { cargando: "Enviando a SUNAT…", ok: "Aceptado con CDR", error: "Rechazado" })}
          >
            Toast promise
          </button>
          <Tooltip texto="Exportar reporte: próximamente">
            <button type="button" className={ACCION_SECUNDARIA}>
              Con tooltip
            </button>
          </Tooltip>
          <BotonAsync pendiente={enviando} icon={<PaperPlaneTiltIcon className="size-4" />} textoPendiente="Enviando…" className={ACCION_PRINCIPAL} onClick={simularEnvio}>
            Enviar a SUNAT
          </BotonAsync>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <ProgresoLineal etiqueta="Subiendo certificado.p12…" valor={64} />
          <ProgresoLineal etiqueta="Enviando lote a SUNAT…" tono="warning" />
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Spinner tamano="xs" />
            <Spinner tamano="sm" />
            <Spinner tamano="default" />
            <Spinner tamano="lg" className="text-primary" />
          </div>
          <div className="flex items-center gap-4">
            <ProgresoCircular valor={72} tamano="sm" />
            <ProgresoCircular valor={40} tono="destructive" />
            <ProgresoCircular tamano="lg" contenido={null} />
          </div>
        </div>
        <div className="grid gap-2">
          <Alerta tono="info" titulo="Entorno de pruebas">Los documentos emitidos aquí no tienen validez tributaria.</Alerta>
          <Alerta tono="aviso" accion={<button type="button" className={ACCION_SECUNDARIA}>Renovar</button>}>El certificado vence en 21 días.</Alerta>
          <Alerta tono="error" titulo="Envío rechazado">Código 2324: el RUC del receptor no existe.</Alerta>
          <Alerta tono="ok">Credenciales SOL verificadas correctamente.</Alerta>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <SkeletonMetricas columnas={2} />
          <div className="flex items-center gap-3">
            <Skeleton className="size-control rounded-full" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-2.5 w-3/4" />
            </div>
          </div>
        </div>
        <EstadoVacio icon={TrayIcon} titulo="Sin documentos todavía" accion={<button type="button" className={BOTON_PRIMARIO}>Nuevo documento</button>}>
          Cuando emitas el primero aparecerá aquí con su estado en SUNAT.
        </EstadoVacio>
        <CabeceraPagina
          volver={<EnlaceVolver href="/ejemplos/facturacion">Cuentas</EnlaceVolver>}
          titulo="Comercial Andina S.A.C."
          descripcion="Cabecera de una página sin título en la barra superior (backoffice, detalle): volver, título, descripción y acciones."
          acciones={<button type="button" className={ACCION_SECUNDARIA}>Suspender</button>}
        />
        <PanelQuitable titulo="Al crédito (cuotas)" etiquetaQuitar="Quitar crédito" onQuitar={() => undefined}>
          <p className="text-control text-muted-foreground">Lo que el usuario agregó con «+ Crédito»; la ✕ lo quita y limpia sus datos.</p>
        </PanelQuitable>
      </section>

      {/* ── Formularios ─────────────────────────────────────────── */}
      <section className={SECCION} style={pasoEntrada(7)}>
        <CabeceraSeccion icon={PencilSimpleIcon} titulo="Formularios" subtitulo="campo · combobox · autocomplete · fecha · hora · fecha y hora · monto · decimal · casilla · grupo de casillas · grupo de campos · grupo de entrada · interruptor · opciones · archivos · buscador · stepper · rango de fechas · mes · contraseña · código · google · deslizador" conBorde={false} className="px-0 py-0" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Buscador etiqueta="Buscar documentos" valor={busqueda} onCambio={setBusqueda} placeholder="Buscar por serie o cliente…" />
          <Campo id="g-buscador-campo" etiqueta="Buscar cliente (variante campo)">
            <Buscador id="g-buscador-campo" variante="campo" valor={busquedaCampo} onCambio={setBusquedaCampo} placeholder="RUC o razón social…" />
          </Campo>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Campo id="g-serie" etiqueta="Serie" ayuda="4 caracteres alfanuméricos">
            <Entrada id="g-serie" mono placeholder="F001" maxLength={4} />
          </Campo>
          <Campo id="g-ruc" etiqueta="RUC" error="Debe tener 11 dígitos.">
            <Entrada id="g-ruc" mono defaultValue="2061479809" />
          </Campo>
          <Campo id="g-motivo" etiqueta="Motivo" error="Cuéntanos al menos una línea.">
            <AreaTexto id="g-motivo" placeholder="Motivo de la anulación" />
          </Campo>
          <Campo id="g-cliente" etiqueta="Cliente" ayuda="Escribe para buscar por razón social o RUC">
            <Combobox
              id="g-cliente"
              valor={cliente}
              onCambio={setCliente}
              items={[
                { value: "20554198211", label: "Corporación Gráfica Andina S.A.C.", detalle: "RUC 20554198211" },
                { value: "20123456789", label: "Inversiones Andinas S.A.C.", detalle: "RUC 20123456789" },
                { value: "44781209", label: "Miguel Ángel Valencia Ramos", detalle: "DNI 44781209" },
              ]}
            />
          </Campo>
          <Campo id="g-producto" etiqueta="Producto" ayuda="Sugiere del catálogo, pero acepta texto libre">
            <Autocomplete
              id="g-producto"
              valor={producto}
              onCambio={setProducto}
              placeholder="Escribe o elige uno…"
              items={["Servicio de consultoría", "Licencia de software anual", "Papel bond A4 (millar)", "Tóner para impresora", "Servicio de mantenimiento"]}
            />
          </Campo>
          <Campo id="g-operacion" etiqueta="Tipo de operación" ayuda="SelectCampo: el combo de formulario, con grupos">
            <SelectCampo
              id="g-operacion"
              valor={operacion}
              onCambio={setOperacion}
              opciones={[
                { value: "0101", label: "0101 · Venta interna", grupo: "Venta interna" },
                { value: "0112", label: "0112 · Venta interna, sustenta gastos deducibles", grupo: "Venta interna" },
                { value: "0200", label: "0200 · Exportación de bienes", grupo: "Exportación" },
                { value: "0401", label: "0401 · Ventas no domiciliados", grupo: "Exportación" },
              ]}
            />
          </Campo>
          <Campo id="g-incoterm" etiqueta="Incoterm" opcional ayuda="Sin elegir muestra el placeholder">
            <SelectCampo id="g-incoterm" valor={incoterm} onCambio={setIncoterm} placeholder="Sin incoterm" mono opciones={["EXW", "FOB", "CIF", "DAP"].map((i) => ({ value: i, label: i }))} />
          </Campo>
          <Campo id="g-estados" etiqueta="Estados" ayuda="SelectCampo con multiple">
            <SelectCampo
              id="g-estados"
              multiple
              valor={estados}
              onCambio={setEstados}
              placeholder="Todos los estados"
              opciones={[
                { value: "aceptado", label: "Aceptado" },
                { value: "observado", label: "Observado" },
                { value: "rechazado", label: "Rechazado" },
                { value: "anulado", label: "Anulado" },
              ]}
            />
          </Campo>
          <Campo id="g-sucursales" etiqueta="Sucursales" ayuda="Combobox con multiple: 2 chips y luego «+N»; Retroceso quita el último">
            <Combobox
              id="g-sucursales"
              multiple
              valor={sucursales}
              onCambio={setSucursales}
              placeholder="Elige sucursales…"
              items={[
                { value: "lima", label: "Lima Centro" },
                { value: "arequipa", label: "Arequipa" },
                { value: "cusco", label: "Cusco" },
                { value: "piura", label: "Piura" },
                { value: "trujillo", label: "Trujillo" },
              ]}
            />
          </Campo>
          <Campo id="g-fecha" etiqueta="Fecha de emisión">
            <EntradaFecha id="g-fecha" valor={fecha} onCambio={setFecha} />
          </Campo>
          <Campo id="g-fecha-en" etiqueta="Date (locale en)">
            <EntradaFecha id="g-fecha-en" valor={fecha} onCambio={setFecha} locale="en" limpiable />
          </Campo>
          <Campo id="g-hora" etiqueta="Hora de emisión" ayuda={`Teclea o elige, cada 15 min · valor: ${hora || "vacío"}`}>
            <EntradaHora id="g-hora" valor={hora} onCambio={setHora} paso={15} limpiable />
          </Campo>
          <Campo id="g-turno" etiqueta="Turno (12 h, de 8 a. m. a 6 p. m.)" ayuda={`ciclo="12" con min y max · valor: ${turno || "vacío"}`}>
            <EntradaHora id="g-turno" valor={turno} onCambio={setTurno} ciclo="12" min="08:00" max="18:00" />
          </Campo>
          <Campo id="g-cita" etiqueta="Cita" ayuda={`Entre el 15 Set 09:00 y el 30 Set 18:00 · valor: ${cita || "vacío"}`}>
            <EntradaFechaHora id="g-cita" valor={cita} onCambio={setCita} min="2026-09-15T09:00" max="2026-09-30T18:00" limpiable />
          </Campo>
          <Campo id="g-monto" etiqueta="Importe total" ayuda="Se formatea al salir del campo">
            <EntradaMonto id="g-monto" valor={monto} onCambio={setMonto} moneda={moneda} onMoneda={setMoneda} />
          </Campo>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setEnviado(String(montoPrueba ?? 0));
            }}
          >
            <Campo id="g-monto-aviso" etiqueta="Importe (no adivina)" ayuda="Escribe «1,234», «1,5,5», «1.234» o «-50»: el campo avisa y entrega null; Enter no envía el formulario mientras haya aviso">
              {montoVisible ? <EntradaMonto id="g-monto-aviso" valor={montoExterno ?? montoPrueba} onCambio={(v) => { setMontoExterno(null); setMontoPrueba(v ?? 0); }} onInvalido={setMotivoApp} /> : <span className="text-control text-muted-foreground">(campo oculto)</span>}
            </Campo>
            <div className="mt-1 flex gap-2">
              <button type="button" id="g-monto-poner-100" className={cn("rounded-sm text-etiqueta underline", FOCO)} onClick={() => setMontoExterno(100)}>poner 100 desde fuera</button>
              <button type="button" id="g-monto-ocultar" className={cn("rounded-sm text-etiqueta underline", FOCO)} onClick={() => setMontoVisible((v) => !v)}>mostrar u ocultar el campo</button>
            </div>
            <p id="g-monto-form-estado" className="mt-1 text-etiqueta text-muted-foreground">
              onInvalido: {motivoApp ?? "null"} · enviado: {enviado ?? "nada"}
            </p>
          </form>
          <Campo id="g-monto-ajuste" etiqueta="Ajuste (con signo)" ayuda="permitirNegativo: «-50» vale -50">
            <EntradaMonto id="g-monto-ajuste" valor={ajuste} onCambio={setAjuste} permitirNegativo />
          </Campo>
          <Campo id="g-descuento" etiqueta="Descuento" ayuda="Escribe 12,5 o 12.5; máximo 100">
            <EntradaDecimal id="g-descuento" valor={descuentoPct} onCambio={setDescuentoPct} min={0} max={100} sufijo="%" />
          </Campo>
          <Campo id="g-piezas" etiqueta="Piezas" ayuda="Solo enteros (decimales={0})">
            <EntradaDecimal id="g-piezas" valor={piezas} onCambio={setPiezas} decimales={0} min={0} alinear="izquierda" />
          </Campo>
          <Campo id="g-cant-num" etiqueta="Cantidad (estado number)" ayuda="onCambio={(v) => set(v ?? 0)}: borrar y teclear 7 deja 7">
            <EntradaDecimal id="g-cant-num" valor={cantidadNum} onCambio={(v) => setCantidadNum(v ?? 0)} decimales={0} />
          </Campo>
          <Campo id="g-obs" etiqueta="Observaciones" opcional>
            <AreaTexto id="g-obs" placeholder="Notas internas…" />
          </Campo>
          <Campo id="g-glosa" etiqueta="Glosa" ayuda="Crece hasta 6 líneas">
            <AreaTexto id="g-glosa" autoAjuste maxFilas={6} contador maxLength={250} placeholder="Detalle del comprobante" />
          </Campo>
          <Campo id="g-cantidad" etiqueta="Cantidad" ayuda="Ítems de la línea">
            <StepperNumerico id="g-cantidad" valor={cantidad} onCambio={setCantidad} min={1} max={99} />
          </Campo>
          <Campo id="g-peso" etiqueta="Peso (kg)" ayuda='Con decimales: paso="any"'>
            <StepperNumerico id="g-peso" valor={peso} onCambio={setPeso} min={0} paso="any" />
          </Campo>
          <Campo id="g-clave" etiqueta="Contraseña" ayuda="Para el registro, no para el login">
            <Contrasena id="g-clave" valor={clave} onCambio={setClave} conFuerza autoComplete="new-password" />
          </Campo>
          <Campo
            id="g-codigo"
            etiqueta="Código de verificación"
            ayuda="Pega el código entero o escríbelo; 000000 simula un código vencido"
            error={codigo === "000000" ? "El código no es válido o ya venció. Revísalo o pide uno nuevo." : undefined}
          >
            <CampoCodigo id="g-codigo" valor={codigo} onCambio={setCodigo} onCompleto={(c) => c !== "000000" && toast.ok("Código completo", "Aquí se enviaría al servidor.")} />
          </Campo>
          <div className="grid content-start gap-1.5">
            <p className={ETIQUETA_CAMPO}>Acceso con Google</p>
            {/* El client id sale de una variable pública: sin ella se ve el estado «no configurado». */}
            <BotonGoogle clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID} texto="continue_with" idioma="es" onCredencial={() => toast.ok("Google respondió", "El ID token se manda al backend para verificarlo.")} />
          </div>
          <Campo id="g-rango" etiqueta="Rango de emisión">
            <EntradaRangoFechas id="g-rango" valor={rango} onCambio={setRango} />
          </Campo>
          <Campo id="g-rango-en" etiqueta="Issue range (en, hasta max)" ayuda="Calendario de rango con límites">
            <EntradaRangoFechas id="g-rango-en" locale="en" valor={rango} onCambio={setRango} max="2026-09-30" />
          </Campo>
          <Campo id="g-periodo" etiqueta="Período" ayuda="Mes del libro electrónico">
            <EntradaMes id="g-periodo" valor={periodo} onCambio={setPeriodo} min="2025-03" max="2026-12" limpiable nombre="periodo" />
          </Campo>
          <Campo id="g-descuento-deslizador" etiqueta="Descuento" ayuda="Aplica sobre el subtotal">
            <Deslizador id="g-descuento-deslizador" etiqueta="Descuento" valor={descuento} onCambio={(v) => setDescuento(v as number)} min={0} max={50} formato={(v) => `${v}%`} />
          </Campo>
          <Campo id="g-montos" etiqueta="Rango de montos" ayuda="Filtra la tabla por total">
            <Deslizador id="g-montos" etiqueta="Monto" valor={rangoMonto} onCambio={(v) => setRangoMonto(v as [number, number])} min={0} max={3000} paso={50} formato={(v) => formatearMonto("PEN", v)} />
          </Campo>
          <div className="grid gap-3">
            <Casilla id="g-auto" etiqueta="Enviar automáticamente a SUNAT" descripcion="Si no, queda firmado hasta que lo envíes" defaultChecked />
            <Interruptor id="g-notif" etiqueta="Notificar por correo" descripcion="Cuando llegue el CDR" defaultChecked />
            <Interruptor id="g-notif-error" etiqueta="Interruptor con error" invalido />
            <Campo id="g-tipo-error" etiqueta="Opción con error" error="Elige otra opción."><GrupoOpciones id="g-tipo-error" nombre="tipo-error" valor="a" onCambio={() => {}} opciones={[{ valor: "a", etiqueta: "Radio marcado con error" }]} /></Campo>
          </div>
          <GrupoOpciones
            nombre="tipo"
            estilo="tarjetas"
            valor={tipo}
            onCambio={setTipo}
            opciones={[
              { valor: "01", etiqueta: "Factura", descripcion: "Para RUC · F###" },
              { valor: "03", etiqueta: "Boleta", descripcion: "Para DNI · B###" },
            ]}
          />
          <div className="md:col-span-2">
            <Campo id="g-cert" etiqueta="Certificado digital" ayuda=".p12 o .pfx · el RUC debe figurar en el OU">
              <ZonaArchivos id="g-cert" archivo={archivo} onCambio={setArchivo} accept=".p12,.pfx" ayuda="PKCS#12 · máx. 1 MB" />
            </Campo>
          </div>
        </div>
        <Formulario
          onSubmit={(e) => {
            e.preventDefault();
            const datos = new FormData(e.currentTarget);
            toast.ok("Formulario nativo", [...datos].map(([k, v]) => `${k}=${String(v)}`).join(" · "));
          }}
        >
          <GrupoCampos leyenda="Usuario" descripcion="Grupo de campos: una sección del formulario">
            <Campo id="g-usuario" etiqueta="Nombre">
              <Entrada id="g-usuario" name="usuario" defaultValue="Ana Quispe" />
            </Campo>
            <Campo id="g-usuario-correo" etiqueta="Correo">
              <Entrada id="g-usuario-correo" name="correo" type="email" defaultValue="ana@example.com" />
            </Campo>
          </GrupoCampos>
          <GrupoCasillas
            leyenda="Permisos"
            nombre="permisos"
            seleccionarTodos
            valor={permisos}
            onCambio={setPermisos}
            error={permisos.length === 0 ? "Elige al menos un permiso." : undefined}
            opciones={[
              { valor: "ver", etiqueta: "Ver documentos" },
              { valor: "emitir", etiqueta: "Emitir documentos", descripcion: "Facturas y boletas" },
              { valor: "anular", etiqueta: "Anular documentos" },
            ]}
          />
          <GrupoCasillas
            leyenda="Columnas a exportar"
            nombre="columnas"
            defaultValor={["fecha", "total"]}
            ayuda="«Fecha» va siempre en la exportación."
            opciones={[
              { valor: "fecha", etiqueta: "Fecha", disabled: true },
              { valor: "cliente", etiqueta: "Cliente" },
              { valor: "total", etiqueta: "Total" },
            ]}
          />
          <div className="col-span-full">
            <button type="submit" className={BOTON_SECUNDARIO}>
              Enviar formulario
            </button>
          </div>
        </Formulario>
        <EjemploGrupoEntrada />
      </section>

      {/* ── Navegación y estructura ─────────────────────────────── */}
      <section className={SECCION} style={pasoEntrada(8)}>
        <CabeceraSeccion icon={FileTextIcon} titulo="Navegación y estructura" subtitulo="tabs · pasos · panel lateral · drawer · aviso responsivo · acordeón · menú ⋯ · confirmación · ⌘K · avatar · popover · toolbar · grupo de botones · hover card · scroll area · shell (rail y barra inferior)" conBorde={false} className="px-0 py-0" />
        <Alerta tono="info" titulo="Shell responsivo">
          El layout de esta demo usa <code className="font-mono">Shell rail=&quot;auto&quot;</code> y <code className="font-mono">BarraInferior</code>: entre 768 y 1279 px el sidebar se pliega a 64 px con tooltips (el botón de su cabecera lo expande y se recuerda); por debajo de 768 px no hay sidebar ni hamburguesa, sino la barra inferior con «Más» y la acción flotante. Reduce el ancho de la ventana para verlo.
        </Alerta>
        <div className="grid gap-3">
          <p className="text-control text-muted-foreground">
            <strong className="font-semibold text-foreground">TabsRuta</strong>: pestañas que son rutas (enlaces con <code className="font-mono">aria-current=&quot;page&quot;</code>, sin <code className="font-mono">role=&quot;tablist&quot;</code>). Pulsa «Series» para cambiar de página; en móvil se desplazan en horizontal.
          </p>
          <DemoTabsRuta />
          <div className="flex flex-wrap items-center gap-3">
            <DemoNotificaciones />
            <DemoNotificaciones mostrarCuenta />
            <DemoNotificaciones vacio />
            <span className="text-control text-muted-foreground">
              <strong className="font-semibold text-foreground">CentroNotificaciones</strong>: con 3 sin leer (punto, y la cifra con <code className="font-mono">mostrarCuenta</code>) y vacío. Abrir una la marca como leída (<code className="font-mono">onLeer</code>); Esc cierra.
            </span>
          </div>
        </div>
        <div className="grid gap-2">
          <p className="text-control text-muted-foreground">
            <strong className="font-semibold text-foreground">MenuUsuario</strong>: la foto de la cuenta (<code className="font-mono">usuario.foto</code>) en el color del acento y, si no carga, las iniciales. El del sidebar también lleva foto. Entre 768 y 1279 px esta demo se pliega como el rail (solo el avatar), porque queda dentro del mismo <code className="font-mono">Shell</code>.
          </p>
          <DemoMenuUsuario />
        </div>
        <div className="grid gap-2">
          <p className="text-control text-muted-foreground">
            <strong className="font-semibold text-foreground">IndicadorBadge</strong>: contador («99+» desde 100) o punto sobre un botón, un ítem del rail o un avatar; la cifra va en el nombre accesible. <strong className="font-semibold text-foreground">Avatar</strong> con <code className="font-mono">estado</code>.
          </p>
          <div className="flex flex-wrap items-center gap-6 py-1">
            <IndicadorBadge cuenta={3} etiqueta={(n) => `${n} sin leer`}>
              <Button variant="outline" size="icon" aria-label="Notificaciones" onClick={() => toast.info("Tienes 3 notificaciones sin leer")}>
                <BellIcon />
              </Button>
            </IndicadorBadge>
            <IndicadorBadge cuenta={128} tono="info" etiqueta={(n) => `${n} documentos en la bandeja`}>
              <Button variant="outline" size="icon" aria-label="Bandeja" onClick={() => toast.info("128 documentos en la bandeja")}>
                <TrayIcon />
              </Button>
            </IndicadorBadge>
            <IndicadorBadge punto tono="aviso" etiqueta={() => "con documentos observados"}>
              <a href="#documentos" aria-label="Documentos" className={cn("flex size-control items-center justify-center rounded-full bg-secondary text-foreground", FOCO)}>
                <FileTextIcon className="size-4" />
              </a>
            </IndicadorBadge>
            <IndicadorBadge punto="metido" etiqueta={() => "con mensajes sin leer"} atributosMarca={{ "data-demo": "metido" }}>
              <Button variant="outline" size="icon" aria-label="Avisos" onClick={() => toast.info("Tienes avisos nuevos")}>
                <BellIcon />
              </Button>
            </IndicadorBadge>
            <IndicadorBadge cuenta={5} tono="neutro" etiqueta={(n) => `${n} tareas asignadas`}>
              <Avatar nombre="Rosa Quispe" />
            </IndicadorBadge>
            <Avatar nombre="Ana Torres" tamano="lg" estado="en-linea" />
            <Avatar nombre="Miguel Valencia" tamano="lg" tono="accent" estado="ausente" />
            <Avatar nombre="Luis Pérez" tamano="lg" tono="primary" estado="ocupado" />
            <Avatar nombre="Rosa Quispe" tamano="xs" estado="en-linea" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2">
            <HoverCard>
              <HoverCardTrigger>
                <span className="cursor-default">
                  <Avatar nombre="Ana Torres" tamano="sm" />
                </span>
              </HoverCardTrigger>
              <HoverCardContent>
                <div className="flex items-center gap-2.5">
                  <Avatar nombre="Ana Torres" tono="primary" />
                  <div className="min-w-0">
                    <p className="text-control font-medium text-foreground">Ana Torres</p>
                    <p className="font-mono text-etiqueta text-muted-foreground">ana@acme.pe</p>
                  </div>
                </div>
                <p className="mt-2 text-control text-muted-foreground">Administradora · 12 documentos emitidos este mes.</p>
              </HoverCardContent>
            </HoverCard>
            <Avatar nombre="Miguel Valencia" tamano="default" tono="primary" />
            <Avatar nombre="cliente@correo-muy-largo.pe" tamano="default" tono="accent" />
          </div>
          <AvatarGroup nombres={["Ana Torres", "Miguel Valencia", "Rosa Quispe", "Luis Pérez", "Wari Comercial"]} max={3} />
          <Separator orientacion="vertical" className="h-6" />
          <GrupoBotones
            etiqueta="Vista de la lista de documentos"
            valor={vista}
            onCambio={setVista}
            opciones={[
              { valor: "lista", etiqueta: "Lista", icon: <ListNumbersIcon className="size-3.5" /> },
              { valor: "tarjetas", etiqueta: "Tarjetas", icon: <PackageIcon className="size-3.5" /> },
            ]}
          />
          <GrupoBotones
            multiple
            etiqueta="Filtrar por estado"
            valor={filtroEstados}
            onCambio={setFiltroEstados}
            opciones={[
              { valor: "aceptados", etiqueta: "Aceptados" },
              { valor: "observados", etiqueta: "Observados" },
              { valor: "anulados", etiqueta: "Anulados" },
            ]}
          />
          <span role="status" className="text-etiqueta text-muted-foreground">
            {filtroEstados.length === 0 ? "Sin filtro de estado" : `Filtrando: ${filtroEstados.join(", ")}`}
          </span>
          <span className="inline-flex items-center gap-1 text-etiqueta text-muted-foreground">
            Paleta <Kbd>⌘K</Kbd>
          </span>
          <Popover>
            <PopoverTrigger className={ACCION_SECUNDARIA}>Filtros avanzados</PopoverTrigger>
            <PopoverContent>
              <PopoverHeader titulo="Filtros avanzados" descripcion="Se aplican solo a esta vista" />
              <div className="grid gap-2 text-control text-muted-foreground">
                <p>Rango de fechas, moneda y estado SUNAT — cualquier contenido rico que no cabe en un tooltip.</p>
              </div>
            </PopoverContent>
          </Popover>
          <Toolbar aria-label="Formato de texto">
            <ToolbarGroup aria-label="Estilo de fuente">
              <ToolbarButton aria-label="Negrita" aria-pressed={negrita} onClick={() => setNegrita((v) => !v)}>
                <TextBIcon />
              </ToolbarButton>
              <ToolbarButton aria-label="Cursiva" aria-pressed={cursiva} onClick={() => setCursiva((v) => !v)}>
                <TextItalicIcon />
              </ToolbarButton>
              <ToolbarButton aria-label="Subrayado" aria-pressed={subrayado} onClick={() => setSubrayado((v) => !v)}>
                <TextUnderlineIcon />
              </ToolbarButton>
            </ToolbarGroup>
            <ToolbarSeparator />
            <ToolbarButton className="w-auto px-2" onClick={() => toast.info("Insertar enlace")}>
              Enlace
            </ToolbarButton>
          </Toolbar>
        </div>
        <ScrollArea alto="140px" className="rounded-lg border border-border/60 bg-muted/40">
          <div className="grid gap-0.5 p-2">
            {["F001-00000136 · Aceptado", "F001-00000135 · Con observaciones", "F001-00000134 · Rechazado", "F001-00000133 · Aceptado", "F001-00000132 · Aceptado", "F001-00000131 · Enviado", "F001-00000130 · Aceptado"].map((linea) => (
              <div key={linea} className="rounded-md px-2 py-1.5 font-mono text-control text-muted-foreground hover:bg-secondary">
                {linea}
              </div>
            ))}
          </div>
        </ScrollArea>
        <Pasos actual={1} pasos={[{ titulo: "Empresa", descripcion: "RUC y razón social" }, { titulo: "Certificado", descripcion: "Archivo .p12" }, { titulo: "Credenciales SOL" }]} />
        <Tabs
          items={[
            { id: "resumen", etiqueta: "Resumen" },
            { id: "items", etiqueta: "Ítems", contador: 3 },
            { id: "historial", etiqueta: "Historial", contador: 2 },
            { id: "pdf", etiqueta: "PDF", disabled: true },
          ]}
          defaultValor="historial"
        >
          {(id) =>
            id === "historial" ? (
              <Timeline
                eventos={[
                  { id: "a", titulo: "Aceptado por SUNAT", detalle: "CDR 0 · La Factura numero F001-136, ha sido aceptada", fecha: "15 Set 2026, 10:32", tono: "ok", actual: true },
                  { id: "b", titulo: "Reintento de envío", detalle: "Timeout del servicio (intento 2 de 3)", fecha: "15 Set 2026, 10:20", tono: "aviso" },
                  { id: "c", titulo: "Firmado", detalle: "XML-DSig con certificado vigente", fecha: "15 Set 2026, 10:18", tono: "neutro" },
                ]}
              />
            ) : id === "resumen" ? (
              <ListaDatos
                columnas={2}
                datos={[
                  { etiqueta: "Documento", valor: "F001-00000136", mono: true },
                  { etiqueta: "Cliente", valor: "Inversiones Andinas S.A.C." },
                  { etiqueta: "Total", valor: "S/ 2,000.01", mono: true },
                  { etiqueta: "Hash", valor: "y4M8+jW8Xp278K1aM02q19KjvO3k=", mono: true },
                ]}
              />
            ) : (
              <p className="text-control text-muted-foreground">Contenido de «{id}».</p>
            )
          }
        </Tabs>
        {/* Tira sola: sin children ni paneles no hay paneles (ni hueco bajo la tira); el contenido lo decide la app según `valor`. Los iconos toman size-4 sin clase. */}
        <div className="grid gap-3">
          <Tabs
            estilo="segmentado"
            valor={bandeja}
            onCambio={setBandeja}
            controla="galeria-bandeja"
            items={[
              { id: "borradores", etiqueta: <><PencilSimpleIcon aria-hidden /> Borradores</>, contador: 4 },
              { id: "enviados", etiqueta: <><PaperPlaneTiltIcon aria-hidden /> Enviados</> },
            ]}
          />
          <p role="tabpanel" id="galeria-bandeja" aria-label="Bandeja" className="text-control text-muted-foreground">{bandeja === "borradores" ? "4 borradores sin enviar a SUNAT." : "Documentos ya enviados."}</p>
        </div>
        {/* Contadores con tono y texto, `etiqueta` y segmentado que se desplaza en una sola fila (estrecha la ventana). */}
        <Tabs
          estilo="segmentado"
          etiqueta="Estado de las cotizaciones"
          defaultValor="archivadas"
          items={[
            { id: "todas", etiqueta: "Todas", contador: "1,482" },
            { id: "vencidas", etiqueta: "Vencidas", contador: "Vencida", tonoContador: "error" },
            { id: "aprobadas", etiqueta: "Aprobadas", contador: "Aprobada", tonoContador: "ok" },
            { id: "resueltas", etiqueta: "Resueltas", contador: "1 resuelto", tonoContador: "ok" },
            { id: "revision", etiqueta: "En revisión", contador: 3, tonoContador: "info" },
            { id: "pendientes", etiqueta: "Pendientes", contador: 7, tonoContador: "aviso", disabled: true },
            { id: "archivadas", etiqueta: "Archivadas", contador: 0 },
          ]}
        />
        {/* Vertical: configuración. Estrecha la ventana: la lista pasa arriba del panel. */}
        <Tabs
          orientacion="vertical"
          etiqueta="Configuración de la empresa"
          items={[
            { id: "empresa", etiqueta: "Empresa" },
            { id: "certificado", etiqueta: "Certificado digital", contador: "Vence pronto", tonoContador: "aviso" },
            { id: "series", etiqueta: "Series", contador: 3 },
            { id: "usuarios", etiqueta: "Usuarios y permisos", disabled: true },
          ]}
          paneles={{
            empresa: <ListaDatos columnas={2} datos={[{ etiqueta: "Razón social", valor: "ACME PERÚ S.A.C." }, { etiqueta: "RUC", valor: "20123456789", mono: true }]} />,
            certificado: <p className="text-control text-muted-foreground">Certificado vigente hasta el 30 de setiembre de 2026.</p>,
            series: <ListaDatos columnas={2} datos={[{ etiqueta: "Facturas", valor: "F001", mono: true }, { etiqueta: "Boletas", valor: "B001", mono: true }]} />,
          }}
        />
        <Acordeon
          defaultAbiertos={["a"]}
          items={[
            { id: "a", titulo: "¿Qué pasa si SUNAT no responde?", detalle: "reintentos automáticos", contenido: "El documento queda en ENVIADO y se reintenta con backoff exponencial hasta 3 veces." },
            { id: "b", titulo: "¿Puedo anular un documento aceptado?", contenido: "Sí, con una comunicación de baja dentro de los 7 días." },
          ]}
        />
        <div className="grid justify-items-start gap-1">
          <Colapsable titulo="Más filtros" className="w-full">
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo id="g-colapsable-serie" etiqueta="Serie">
                <Entrada id="g-colapsable-serie" mono placeholder="F001" maxLength={4} />
              </Campo>
              <Campo id="g-colapsable-cliente" etiqueta="Cliente">
                <Entrada id="g-colapsable-cliente" placeholder="Razón social" />
              </Campo>
            </div>
          </Colapsable>
          <Colapsable titulo="Datos adicionales del comprobante" defaultAbierto className="w-full">
            <ListaDatos datos={[{ etiqueta: "Orden de compra", valor: "OC-000482", mono: true }, { etiqueta: "Guía de remisión", valor: "T001-00000021", mono: true }]} />
          </Colapsable>
          <Colapsable titulo={detalleTecnico ? "Ocultar detalle técnico" : "Detalle técnico"} abierto={detalleTecnico} onCambio={setDetalleTecnico}>
            <p className="text-control text-muted-foreground">HTTP 200 · respuesta en 840 ms · 1 intento.</p>
          </Colapsable>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => setPanel(true)}>
            Abrir panel lateral
          </button>
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => setDrawer(true)}>
            Abrir drawer (móvil)
          </button>
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => setConfirmar(true)}>
            Diálogo de confirmación
          </button>
          <button type="button" className={ACCION_SECUNDARIA} onClick={() => setPaleta(true)}>
            Paleta ⌘K
          </button>
          <DemoAvisos />
          <TarjetaPaso numero={2} total={3} titulo="Certificado digital" className="basis-full" pie={<><button type="button" className={BOTON_SECUNDARIO}>Atrás</button><button type="button" className={BOTON_PRIMARIO}>Continuar</button></>}>
            <p className="text-control text-muted-foreground">Contenido del paso (formulario del certificado).</p>
          </TarjetaPaso>
        </div>
        <PanelLateral open={panel} onOpenChange={setPanel} icon={ShieldCheckIcon} titulo="F001-00000136" descripcion="Factura electrónica · Aceptada" pie={<button type="button" className={BOTON_PRIMARIO} onClick={() => setPanel(false)}>Cerrar</button>}>
          <ListaDatos datos={[{ etiqueta: "Cliente", valor: "Inversiones Andinas S.A.C." }, { etiqueta: "Total", valor: "S/ 2,000.01", mono: true }]} />
        </PanelLateral>
        <Drawer open={drawer} onOpenChange={setDrawer}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>F001-00000136</DrawerTitle>
              <DrawerDescription>Factura electrónica · Aceptada</DrawerDescription>
            </DrawerHeader>
            <div className="px-4">
              <ListaDatos datos={[{ etiqueta: "Cliente", valor: "Inversiones Andinas S.A.C." }, { etiqueta: "Total", valor: "S/ 2,000.01", mono: true }]} />
            </div>
            <DrawerFooter>
              <DrawerClose render={<button type="button" className={BOTON_PRIMARIO} />}>Cerrar</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <DialogoConfirmacion open={confirmar} onOpenChange={setConfirmar} titulo="Anular 3 documentos" descripcion="Se enviará una comunicación de baja a SUNAT" textoConfirmar="Sí, anular" onConfirmar={async () => { toast.ok("Comunicación de baja enviada"); }}>
          Los documentos anulados no se pueden recuperar.
        </DialogoConfirmacion>
        <Paleta
          open={paleta}
          onOpenChange={setPaleta}
          comandos={[
            { id: "docs", label: "Documentos", detalle: "/ejemplos/facturacion", grupo: "Ir a", icon: FileTextIcon, href: "/ejemplos/facturacion" },
            { id: "series", label: "Series", detalle: "/ejemplos/series", grupo: "Ir a", href: "/ejemplos/series" },
            { id: "nuevo", label: "Nuevo documento", grupo: "Acciones", icon: PencilSimpleIcon, onSelect: () => toast.info("Nuevo documento") },
          ]}
        />
      </section>

      {/* ── Datos y dashboard ───────────────────────────────────── */}
      <section className={SECCION} style={pasoEntrada(9)}>
        <CabeceraSeccion icon={ShieldCheckIcon} titulo="Datos y dashboard" subtitulo="kpi · gráficos · tabla de datos · selección múltiple" conBorde={false} className="px-0 py-0" />
        <div className="grid gap-3 md:grid-cols-3">
          <Kpi etiqueta="Facturado (mes)" valor={<NumeroAnimado valor={128430} prefijo="S/ " />} variacion={12.4} serie={[42, 48, 45, 60, 58, 71, 80]} />
          <Kpi etiqueta="Documentos emitidos" valor={<NumeroAnimado valor={1236} />} variacion={-3.1} serie={[120, 110, 130, 125, 118, 121, 116]} />
          <Kpi etiqueta="Rechazados" valor={<NumeroAnimado valor={4} />} variacion={-40} invertir serie={[9, 7, 8, 6, 5, 6, 4]} />
        </div>
        {/* KPI con `sufijo`, `ayuda`, `pie` (libre o par etiqueta/valor) y `valorConTono`; en móvil la fila se desliza (`desplazable`). */}
        <FilaMetricas columnas={3} desplazable etiqueta="Indicadores de ejemplo">
          <Kpi etiqueta="Cobranza del mes" tono="ok" valorConTono valor="82" sufijo="%" ayuda="Por encima de la meta" pie={{ etiqueta: "Meta", valor: "75%" }} />
          <Kpi etiqueta="Por cobrar" tono="error" valorConTono valor="S/ 14,200" pie="Vence el 30/11" />
          <Metrica etiqueta="Stock crítico" sufijo="/ 136" ayuda="Reponer esta semana" tono="aviso" valorConTono pie={{ etiqueta: "Almacén", valor: "Central" }}>
            12
          </Metrica>
        </FilaMetricas>
        <div className="grid gap-3 lg:grid-cols-2">
          <GraficoBarras
            apiladas
            titulo="Emitidos por tipo (apiladas)"
            categorias={["Abr", "May", "Jun", "Jul", "Ago", "Set"]}
            series={[
              { nombre: "Facturas", valores: [120, 140, 135, 160, 172, 190] },
              { nombre: "Boletas", valores: [80, 95, 90, 110, 120, 118] },
              { nombre: "Notas", valores: [6, 4, 9, 5, 8, 7] },
            ]}
            descripcion="Facturas, boletas y notas por mes; el total sube de 206 en abril a 315 en setiembre."
          />
          <GraficoLineas
            area
            titulo="Facturado contra la meta (S/ miles)"
            categorias={["Abr", "May", "Jun", "Jul", "Ago", "Set"]}
            series={[
              { nombre: "Real", valores: [82, 95, 91, 110, 121, 128] },
              { nombre: "Meta", valores: [100, 100, 100, 110, 110, 110], discontinua: true },
            ]}
            formato={(v) => `${v}k`}
            descripcion="Lo facturado supera la meta desde agosto."
          />
          <GraficoDona
            titulo="Ventas por medio de pago"
            partes={[
              { nombre: "Efectivo", valor: 5200, detalle: "Caja y delivery" },
              { nombre: "Yape / Plin", valor: 3100 },
              { nombre: "Tarjeta", valor: 1900 },
              { nombre: "Transferencia", valor: 260 },
              { nombre: "Depósito", valor: 90 },
              { nombre: "Vale", valor: 50 },
            ]}
            formato={(v) => `S/ ${v.toLocaleString("en-US")}`}
            centro="S/ 10,600"
          />
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          <GraficoBarras titulo="Documentos por mes" categorias={["Abr", "May", "Jun", "Jul", "Ago", "Set"]} series={[{ nombre: "Facturas", valores: [120, 140, 135, 160, 172, 190] }, { nombre: "Boletas", valores: [80, 95, 90, 110, 120, 118] }]} />
          <GraficoLineas titulo="Facturado (S/ miles)" categorias={["Abr", "May", "Jun", "Jul", "Ago", "Set"]} series={[{ nombre: "PEN", valores: [82, 95, 91, 110, 121, 128] }]} formato={(v) => `${v}k`} />
        </div>
        {/* Los días de un mes dentro de otra tarjeta: `plano`, rótulo cada cinco días, sin marca los días en 0 y hoy (el último) destacado. */}
        <div className={cn(TARJETA, "grid gap-2 p-4")}>
          <h3 id="galeria-dias-titulo" className="text-titulo text-foreground">
            Emitidos por día
          </h3>
          <GraficoBarras
            plano
            etiquetadoPor="galeria-dias-titulo"
            descripcion="75 comprobantes en 31 días; el pico, el día 18 con 9."
            categorias={DIAS_DEL_MES.map((d) => String(d.dia))}
            series={[{ nombre: "Emitidos", valores: DIAS_DEL_MES.map((d) => d.emitidos) }]}
            destacado={DIAS_DEL_MES.length - 1}
            rotuloVisible={(i) => i === 0 || i === DIAS_DEL_MES.length - 1 || DIAS_DEL_MES[i].dia % 5 === 0}
            tituloDeCategoria={(i) => `${DIAS_DEL_MES[i].dia} oct: ${DIAS_DEL_MES[i].emitidos} comprobantes`}
            alto={160}
          />
        </div>
        <GraficoBarras
          titulo="Conteos pequeños (eje entero)"
          enteros
          categorias={["Lun", "Mar", "Mié", "Jue"]}
          series={[{ nombre: "Prácticas", valores: [0, 1, 1, 0] }]}
          alto={140}
        />
        <TablaDatos
          columnas={COLUMNAS}
          filas={DOCS}
          clave={(d) => d.id}
          unidad="documentos"
          ordenInicial={{ id: "numero", dir: "desc" }}
          seleccion={{
            seleccionados: docsSeleccionados,
            onCambio: setDocsSeleccionados,
            acciones: (
              <>
                <button type="button" className={ACCION_MASIVA} onClick={() => toast.ok("Reenviados", `${docsSeleccionados.length} documento(s) en cola.`)}>
                  <PaperPlaneTiltIcon className="size-4" />
                  Reenviar
                </button>
                <button type="button" className={ACCION_MASIVA} onClick={() => toast.ok("Descarga lista", `${docsSeleccionados.length} XML comprimidos.`)}>
                  <DownloadSimpleIcon className="size-4" />
                  Descargar XML
                </button>
                <button type="button" className={ACCION_MASIVA_PELIGRO} onClick={() => toast.error("No se pudo anular", "Requiere confirmación adicional.")}>
                  <ProhibitIcon className="size-4" />
                  Anular
                </button>
              </>
            ),
          }}
        />
        {/* El mismo listado completo en cliente con buscador, columnas visibles (una «Fijo», «Restablecer» y recordadas con
            `claveAlmacenamiento`), CSV e impresión. Bajo 768 px cada fila es una tarjeta (`tarjetaMovil`); `anchoMinimo` hace
            scroll horizontal dentro de la tarjeta; `pie` suma los totales; `filaActiva` resalta la fila abierta. */}
        <TablaListado
          titulo="Documentos"
          columnas={COLUMNAS_LISTADO}
          filas={DOCS}
          clave={(d) => d.id}
          unidad="documentos"
          placeholderBusqueda="Buscar por número o cliente…"
          claveAlmacenamiento="khipu-ejemplo:documentos:columnas"
          anchoMinimo="44rem"
          filaActiva={docActivo}
          onFila={(d) => setDocActivo(d.id)}
          pieEtiqueta="Total"
          pie={{ total: formatearMonto("PEN", DOCS.reduce((suma, d) => suma + d.total, 0)) }}
          tarjetaMovil={(d) => (
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold">{d.numero}</span>
                <PillEstado tono={d.estado}>{ESTADO_DOC[d.estado]}</PillEstado>
              </div>
              <span className="truncate text-muted-foreground">{d.cliente}</span>
              <span className="font-mono tabular-nums">{formatearMonto("PEN", d.total)}</span>
            </div>
          )}
        />
      </section>

      <DemoEscena className={SECCION} style={pasoEntrada(10)} />

      <DemoIndice className={SECCION} style={pasoEntrada(10.5)} />
    </>
  );
}
