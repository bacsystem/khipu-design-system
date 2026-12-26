// BotonGoogle: el cargador de Google Identity Services y el montaje del botón (lib/google-identidad) con un documento y un
// `window.google` falsos, y el marcado del componente en sus estados sin script (no configurado, cargando).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { crearCargadorGoogle, montarBotonGoogle, intentarBotonGoogle, reintentarConservandoFoco, anchoBotonGoogle, googleAccountsId, URL_SCRIPT_GOOGLE } = await cargarTsx("lib/google-identidad");
const { BotonGoogle, TEXTOS_BOTON_GOOGLE_ES } = await cargarTsx("components/patrones/boton-google");

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const leer = (ruta) => readFileSync(join(RAIZ, ruta), "utf8").replaceAll("\r\n", "\n");

/** Un `<script>` falso: guarda sus oyentes para disparar `load` o `error` desde la prueba. */
function scriptFalso(documento) {
  const oyentes = { load: new Set(), error: new Set() };
  const script = {
    src: "",
    async: false,
    defer: false,
    addEventListener: (tipo, f) => oyentes[tipo].add(f),
    removeEventListener: (tipo, f) => oyentes[tipo].delete(f),
    remove: () => documento.scripts.splice(documento.scripts.indexOf(script), 1),
    disparar: (tipo) => [...oyentes[tipo]].forEach((f) => f()),
    oyentes,
  };
  return script;
}

function documentoFalso() {
  const documento = {
    scripts: [],
    createElement: () => scriptFalso(documento),
    querySelector: (selector) => documento.scripts.find((s) => selector === `script[src="${s.src}"]`) ?? null,
    head: { appendChild: (s) => documento.scripts.push(s) },
  };
  return documento;
}

/** Un `google.accounts.id` falso que anota lo que recibe. */
function googleFalso() {
  const llamadas = { initialize: [], renderButton: [] };
  return {
    llamadas,
    id: {
      initialize: (config) => llamadas.initialize.push(config),
      renderButton: (contenedor, opciones) => llamadas.renderButton.push({ contenedor, opciones }),
    },
  };
}

test("carga el script oficial una sola vez aunque lo pidan varios botones", async () => {
  const documento = documentoFalso();
  const ventana = {};
  const cargar = crearCargadorGoogle(documento, ventana);
  const a = cargar();
  const b = cargar();
  assert.equal(a, b, "la misma promesa");
  assert.equal(documento.scripts.length, 1);
  const [script] = documento.scripts;
  assert.equal(script.src, "https://accounts.google.com/gsi/client");
  assert.equal(URL_SCRIPT_GOOGLE, script.src);
  assert.equal(script.async, true);
  const { id } = googleFalso();
  ventana.google = { accounts: { id } };
  script.disparar("load");
  assert.equal(await a, id);
  assert.equal(await cargar(), id, "ya cargado: no vuelve a poner el script");
  assert.equal(documento.scripts.length, 1);
  assert.equal(script.oyentes.load.size + script.oyentes.error.size, 0, "suelta sus oyentes");
});

test("reutiliza un <script> de GIS que ya puso la app y no lo quita si falla", async () => {
  const documento = documentoFalso();
  const propio = scriptFalso(documento);
  propio.src = URL_SCRIPT_GOOGLE;
  documento.scripts.push(propio);
  const cargar = crearCargadorGoogle(documento, {});
  const promesa = cargar();
  assert.equal(documento.scripts.length, 1);
  propio.disparar("error");
  await assert.rejects(promesa, /google_no_cargo/);
  assert.deepEqual(documento.scripts, [propio]);
});

test("si el <script> de la app falló, el reintento lo reemplaza por uno nuevo en vez de esperar un evento que no llega", async () => {
  const documento = documentoFalso();
  const ventana = {};
  const propio = scriptFalso(documento);
  propio.src = URL_SCRIPT_GOOGLE;
  documento.scripts.push(propio);
  const cargar = crearCargadorGoogle(documento, ventana);
  const primera = cargar();
  propio.disparar("error");
  await assert.rejects(primera, /google_no_cargo/);

  const segunda = cargar();
  assert.equal(documento.scripts.length, 1, "no duplica el script");
  const [nuevo] = documento.scripts;
  assert.notEqual(nuevo, propio, "una etiqueta que ya terminó no se vuelve a descargar");
  assert.equal(nuevo.src, URL_SCRIPT_GOOGLE);
  const { id } = googleFalso();
  ventana.google = { accounts: { id } };
  nuevo.disparar("load");
  assert.equal(await segunda, id);
});

test("si el script falla se rechaza, quita su etiqueta y el siguiente intento vuelve a cargar", async () => {
  const documento = documentoFalso();
  const ventana = {};
  const cargar = crearCargadorGoogle(documento, ventana);
  const primera = cargar();
  documento.scripts[0].disparar("error");
  await assert.rejects(primera, /google_no_cargo/);
  assert.equal(documento.scripts.length, 0, "el fallo no queda cacheado");
  const segunda = cargar();
  assert.notEqual(segunda, primera);
  assert.equal(documento.scripts.length, 1);
  ventana.google = { accounts: { id: googleFalso().id } };
  documento.scripts[0].disparar("load");
  await segunda;
});

test("cargó pero sin google.accounts.id, o no respondió a tiempo: falla", async () => {
  const documento = documentoFalso();
  const sinApi = crearCargadorGoogle(documento, {});
  const promesa = sinApi();
  documento.scripts[0].disparar("load");
  await assert.rejects(promesa, /google_sin_api/);
  const lento = crearCargadorGoogle(documentoFalso(), {}, 5);
  await assert.rejects(lento(), /google_tiempo_agotado/);
});

test("googleAccountsId solo acepta un google.accounts.id con initialize y renderButton", () => {
  assert.equal(googleAccountsId(undefined), null);
  assert.equal(googleAccountsId({ google: { accounts: { id: { initialize() {} } } } }), null);
  const { id } = googleFalso();
  assert.equal(googleAccountsId({ google: { accounts: { id } } }), id);
});

const OPCIONES = { clientId: "id-de-prueba.apps.googleusercontent.com", texto: "signup_with", tema: "claro", forma: "pill", ancho: 320 };

function contenedorFalso() {
  return { vaciado: 0, replaceChildren() { this.vaciado++; } };
}

test("montar: initialize con el client_id y renderButton con las opciones oficiales (claro = outline)", () => {
  const { id, llamadas } = googleFalso();
  const contenedor = contenedorFalso();
  montarBotonGoogle(id, contenedor, { ...OPCIONES, idioma: "es", onCredencial() {} });
  assert.equal(llamadas.initialize.length, 1);
  assert.equal(llamadas.initialize[0].client_id, OPCIONES.clientId);
  assert.equal(contenedor.vaciado, 1, "vacía el contenedor antes de pintar");
  assert.equal(llamadas.renderButton[0].contenedor, contenedor);
  assert.deepEqual(llamadas.renderButton[0].opciones, {
    type: "standard",
    theme: "outline",
    size: "large",
    text: "signup_with",
    shape: "pill",
    logo_alignment: "left",
    width: 320,
    locale: "es",
  });
});

test("montar en oscuro usa filled_black; sin idioma no manda locale", () => {
  const { id, llamadas } = googleFalso();
  montarBotonGoogle(id, contenedorFalso(), { ...OPCIONES, tema: "oscuro", onCredencial() {} });
  assert.equal(llamadas.renderButton[0].opciones.theme, "filled_black");
  assert.equal("locale" in llamadas.renderButton[0].opciones, false);
});

test("el callback entrega el ID token a onCredencial y descarta respuestas sin credencial", () => {
  const { id, llamadas } = googleFalso();
  const recibidos = [];
  montarBotonGoogle(id, contenedorFalso(), { ...OPCIONES, onCredencial: (t) => recibidos.push(t) });
  const { callback } = llamadas.initialize[0];
  callback({ credential: "header.payload.firma" });
  callback({});
  callback({ credential: "" });
  callback({ credential: 42 });
  assert.deepEqual(recibidos, ["header.payload.firma"]);
});

test("el ancho del botón sigue al contenedor dentro de 200–400 px", () => {
  assert.equal(anchoBotonGoogle(328), 328);
  assert.equal(anchoBotonGoogle(1200), 400);
  assert.equal(anchoBotonGoogle(150), 200);
  assert.equal(anchoBotonGoogle(0), 400, "sin medida (oculto) pide el máximo");
});

/** Deja correr las promesas pendientes (el `then` del cargador). */
const esperarPromesas = () => new Promise((resolver) => setImmediate(resolver));

/** Un intento de `intentarBotonGoogle` que anota lo que avisa. */
function intentar(cargar, { contenedor = contenedorFalso(), ancho = 328 } = {}) {
  const avisos = [];
  const opciones = { ...OPCIONES, onCredencial() {} };
  delete opciones.ancho; // lo pone el intento, con la medida
  const cancelar = intentarBotonGoogle({
    cargar,
    contenedor: () => contenedor,
    ancho: () => ancho,
    opciones,
    alListo: () => avisos.push("listo"),
    alError: (error) => avisos.push(error.message),
  });
  return { avisos, cancelar };
}

test("si el script no carga, el intento avisa el error; el reintento pinta el botón y avisa listo", async () => {
  const documento = documentoFalso();
  const ventana = {};
  const cargar = crearCargadorGoogle(documento, ventana);
  const primero = intentar(cargar);
  documento.scripts[0].disparar("error");
  await esperarPromesas();
  assert.deepEqual(primero.avisos, ["google_no_cargo"]);

  const { id, llamadas } = googleFalso();
  const contenedor = contenedorFalso();
  const reintento = intentar(cargar, { contenedor, ancho: 328 });
  ventana.google = { accounts: { id } };
  documento.scripts[0].disparar("load");
  await esperarPromesas();
  assert.deepEqual(reintento.avisos, ["listo"]);
  assert.equal(llamadas.renderButton[0].contenedor, contenedor);
  assert.equal(llamadas.renderButton[0].opciones.width, 328, "el ancho medido, dentro de 200–400 px");
});

test("sin contenedor o si GIS falla al pintar, el intento avisa el error en vez de quedarse cargando", async () => {
  const { id } = googleFalso();
  const sinContenedor = intentar(() => Promise.resolve(id), { contenedor: null });
  const roto = { initialize() {}, renderButton() { throw new Error("gis_roto"); } };
  const alPintar = intentar(() => Promise.resolve(roto));
  await esperarPromesas();
  assert.deepEqual(sinContenedor.avisos, ["google_sin_contenedor"]);
  assert.deepEqual(alPintar.avisos, ["gis_roto"]);
});

test("un intento cancelado (el efecto se limpió) no avisa nada", async () => {
  const { id, llamadas } = googleFalso();
  const exito = intentar(() => Promise.resolve(id));
  exito.cancelar();
  const fallo = intentar(() => Promise.reject(new Error("google_no_cargo")));
  fallo.cancelar();
  await esperarPromesas();
  assert.deepEqual([...exito.avisos, ...fallo.avisos], []);
  assert.equal(llamadas.renderButton.length, 0);
});

const html = (props) => renderToStaticMarkup(createElement(BotonGoogle, { onCredencial() {}, ...props }));

test("el contenedor de GIS sigue montado (oculto) mientras se ve un mensaje, para que un intento posterior pinte", () => {
  assert.match(html({ clientId: "" }), /<div class="relative min-h-10 hidden" aria-busy="false"><div class="w-full"><\/div><\/div>/);
});

test("la región viva de «Cargando…» queda fuera del bloque oculto y vacía mientras se ve un mensaje", () => {
  // Con mensaje se pinta lo mismo que en el error (el SSR no llega al error): al reintentar, la región ya está en el árbol
  // de accesibilidad y su texto pasa de vacío a «Cargando…», que es lo que el lector de pantalla anuncia.
  const conMensaje = html({ clientId: "" });
  assert.match(conMensaje, /<div class="relative min-h-10 hidden" aria-busy="false"><div class="w-full"><\/div><\/div><span role="status" class="sr-only"><\/span><\/div>$/);
  assert.match(html({ clientId: OPCIONES.clientId }), /<\/div><span role="status" class="sr-only">Cargando el acceso con Google…<\/span><\/div>$/);
});

test("al reintentar, el foco pasa al marco antes de que el botón de reintento se desmonte (no cae al <body>)", () => {
  const orden = [];
  const marco = { focus: (opciones) => orden.push(["foco", opciones]) };
  reintentarConservandoFoco(marco, () => orden.push(["reintento"]));
  assert.deepEqual(orden, [["foco", { preventScroll: true }], ["reintento"]]);
  assert.doesNotThrow(() => reintentarConservandoFoco(null, () => {}), "sin marco montado solo reintenta");
});

test("el marco puede recibir el foco sin entrar en el orden de Tab, y el aviso de carga tiene una región viva fija", () => {
  const salida = html({ clientId: OPCIONES.clientId });
  assert.match(salida, /^<div tabindex="-1" class="grid w-full max-w-100 gap-1.5 outline-none">/i);
  assert.match(html({ clientId: "" }), /^<div tabindex="-1"/i);
  const fuente = leer("src/components/patrones/boton-google.tsx");
  assert.match(fuente, /function reintentar\(\) \{\n {4}reintentarConservandoFoco\(marco\.current, \(\) => \{/);
});

test("en el error, «Reintentar con Google» vuelve a cargando y repite el intento; el ancho se mide en el marco visible", () => {
  const fuente = leer("src/components/patrones/boton-google.tsx");
  assert.equal(TEXTOS_BOTON_GOOGLE_ES.reintentar, "Reintentar con Google");
  assert.match(fuente, /disabled=\{!clientId\}\s+onClick=\{clientId \? reintentar : undefined\}/);
  assert.match(fuente, /\{clientId \? textos\.reintentar : textos\.noDisponible\}/);
  assert.match(fuente, /reintentarConservandoFoco\(marco\.current, \(\) => \{\n {6}setEstado\("cargando"\);\n {6}setIntento\(\(n\) => n \+ 1\);\n {4}\}\);/);
  assert.match(fuente, /\}, \[clientId, texto, temaBoton, forma, idioma, intento\]\);/);
  assert.match(fuente, /return intentarBotonGoogle\(\{\n {6}cargar: cargarGoogle,/);
  assert.match(fuente, /ancho: \(\) => marco\.current\?\.offsetWidth \?\? 0,/);
  assert.match(fuente, /<div ref=\{marco\} tabIndex=\{-1\} className=/);
});

test("sin clientId: botón deshabilitado y el mensaje de no configurado, sin cargar nada", () => {
  const salida = html({ clientId: "" });
  assert.match(salida, /<button type="button" disabled=""/);
  assert.match(salida, new RegExp(TEXTOS_BOTON_GOOGLE_ES.noDisponible));
  assert.match(salida, /role="status"[^>]*>El acceso con Google no está configurado\.</);
});

test("con clientId, antes de cargar: espacio reservado ocupado y aviso para lector de pantalla", () => {
  const salida = html({ clientId: OPCIONES.clientId });
  assert.match(salida, /aria-busy="true"/);
  assert.match(salida, /class="sr-only">Cargando el acceso con Google…</);
  assert.doesNotMatch(salida, /<button/);
  assert.doesNotMatch(salida, /apps\.googleusercontent/, "el client id no se pinta en el HTML");
});

test("los textos se traducen", () => {
  const salida = html({ clientId: undefined, textos: { noDisponible: "Google unavailable", noConfigurado: "Google sign-in is not set up." } });
  assert.match(salida, />Google unavailable</);
  assert.match(salida, />Google sign-in is not set up\.</);
});

test("ningún client id fijo ni registro de la credencial en el código", () => {
  for (const ruta of ["src/lib/google-identidad.ts", "src/components/patrones/boton-google.tsx", "src/app/(docs)/componentes/boton-google/page.tsx", "src/app/(docs)/componentes/boton-google/demo.tsx"]) {
    const fuente = leer(ruta);
    assert.doesNotMatch(fuente, /\d+-[a-z0-9]+\.apps\.googleusercontent\.com/, `${ruta}: client id fijo`);
    if (ruta.startsWith("src/lib") || ruta.includes("boton-google")) assert.doesNotMatch(fuente, /console\./, `${ruta}: no registra nada`);
  }
});
