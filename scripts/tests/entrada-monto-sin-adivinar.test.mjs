// #82 y #104: EntradaMonto no adivina ni redondea ni borra el signo en silencio. La regla vive en `analizarDecimal` (lib/decimal), que se prueba por valor, una fila por caso de las tablas de los issues;
// el componente se prueba por render (props, contexto de Campo, ids) y por la fuente (el `onChange` la llama con los argumentos correctos y comunica `null`): el DS no tiene jsdom (#69).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analizarDecimal } from "../../src/lib/decimal.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

const { EntradaMonto } = await cargarTsx("components/formularios/entrada-monto");
const { Campo } = await cargarTsx("components/formularios/campo");
const { conservaRechazo, derivarRechazo, emisionInvalido, emitirInvalido, ESTADO_RECHAZO_INICIAL, pasoInvalido, mensajeValidez, motivoVisible, transicionRechazo, TEXTOS_AVISO_ES, vistaRechazo } = await cargarTsx("components/formularios/rechazo-decimal");
const monto = readFileSync(fileURLToPath(new URL("../../src/components/formularios/entrada-monto.tsx", import.meta.url)), "utf8");

const AMB = { valor: null, invalido: "ambiguo" };
const DEC = { valor: null, invalido: "decimales" };
const NEG = { valor: null, invalido: "negativo" };
const dos = (t, o = {}) => analizarDecimal(t, { decimales: 2, ...o });

test("#82 ambiguo: «1,234» y «2,500» con menos de 3 decimales, «7,899» con 10 en un monto, y «1.234» en un campo entero", () => {
  assert.deepEqual(dos("1,234"), AMB);
  assert.deepEqual(dos("2,500"), AMB);
  assert.deepEqual(dos("1,234", { decimales: 0 }), AMB);
  assert.deepEqual(dos("1.234", { decimales: 0 }), AMB);
  assert.deepEqual(analizarDecimal("1,234", { decimales: 1 }), AMB);
  assert.deepEqual(analizarDecimal("1,234", { decimales: 2 }), AMB);
  assert.deepEqual(analizarDecimal("2,500", { decimales: 2 }), AMB);
});

test("#82 separador repetido sin agrupación válida: «1,5,5» y «1,23,4» son inválidos, no 155 ni 1234", () => {
  assert.deepEqual(dos("1,5,5"), AMB);
  assert.deepEqual(dos("1,23,4"), AMB);
  assert.deepEqual(dos("1.5.5"), AMB);
  assert.deepEqual(dos("1,234,56"), AMB);
  assert.deepEqual(dos("1,234,567,"), AMB);
  assert.deepEqual(dos("1,23,456.5"), AMB, "mezcla con un grupo mal formado");
  assert.deepEqual(dos("1.234,5,6"), AMB, "dos decimales");
});

test("#82 más decimales de los permitidos: «1.234» con 2 es inválido (antes 1.23) y no se redondea", () => {
  assert.deepEqual(dos("1.234"), DEC);
  assert.deepEqual(dos("1.250"), DEC);
  assert.deepEqual(dos("12,3456"), DEC);
  assert.deepEqual(dos("12,345"), AMB, "una coma con 3 dígitos es ambigua, no «decimales de más»");
  assert.deepEqual(dos("0,125"), DEC, "con 2 decimales");
  assert.deepEqual(dos("1,5", { decimales: 0 }), DEC);
  assert.deepEqual(dos("1.5", { decimales: 0 }), DEC);
  assert.deepEqual(dos("100.12345678901", { decimales: 10 }), DEC);
});

test("#82 los casos no ambiguos no cambian", () => {
  assert.equal(dos("12,5").valor, 12.5);
  assert.equal(dos("12.5").valor, 12.5);
  assert.equal(dos("1,5").valor, 1.5);
  assert.equal(dos("0,125", { decimales: 3 }).valor, 0.125);
  assert.equal(dos("0,125", { decimales: 10 }).valor, 0.125);
  assert.equal(dos("1.234,56").valor, 1234.56);
  assert.equal(dos("1,234.56").valor, 1234.56);
  assert.equal(dos("1,234,567").valor, 1234567);
  assert.equal(dos("1.234.567").valor, 1234567);
  assert.equal(dos("1.234.567,5").valor, 1234567.5);
  assert.equal(dos("1180,50").valor, 1180.5);
  assert.equal(dos("1234").valor, 1234);
  assert.equal(dos("12,").valor, 12, "el decimal recién tecleado no avisa");
  assert.equal(dos(",5").valor, 0.5);
  assert.equal(dos("1,5", { decimales: 10 }).valor, 1.5);
  assert.equal(dos("262144.03", { decimales: 10 }).valor, 262144.03);
  assert.equal(dos("7,899", { decimales: 10 }).valor, 7.899, "con 3 o más decimales la coma es decimal (el precio del combustible que motivó #82)");
  assert.equal(dos("1,234", { decimales: 3 }).valor, 1.234);
  assert.equal(dos("2,500", { decimales: 4 }).valor, 2.5);
  assert.equal(dos("1.234", { decimales: 3 }).valor, 1.234, "con 3 decimales el punto es decimal");
  assert.equal(dos("1.234", { decimales: 10 }).valor, 1.234);
  for (const t of ["12,5", "1.234,56", "1,234,567"]) assert.equal(dos(t).invalido, undefined, t);
});

test("#104 negativo sin permitirNegativo: «-50», «-0» y «-» son inválidos (antes 50, 0 y vacío)", () => {
  assert.deepEqual(dos("-50"), NEG);
  assert.deepEqual(dos("-0"), NEG);
  assert.deepEqual(dos("-"), NEG);
  assert.deepEqual(dos("-12,5"), NEG);
  assert.equal(dos("50").valor, 50);
  assert.deepEqual(dos(""), { valor: null });
});

test("#104 con permitirNegativo: «-50» vale -50, «-0» vale 0 (no -0), «-» es solo null mientras se teclea", () => {
  const p = (t, o = {}) => dos(t, { permitirNegativo: true, ...o });
  assert.deepEqual(p("-50"), { valor: -50 });
  assert.equal(Object.is(p("-0").valor, 0), true);
  assert.deepEqual(p("-"), { valor: null });
  assert.deepEqual(p("50"), { valor: 50 });
  assert.deepEqual(p(""), { valor: null });
  assert.equal(p("-1.234,5").valor, -1234.5);
  assert.deepEqual(p("-1,234"), AMB, "el signo no quita la ambigüedad");
  assert.deepEqual(p("-1.234"), DEC);
});

const MONTO = { id: "m", valor: null, onCambio() {} };
const render = (props = {}, campo) => renderToStaticMarkup(campo ? h(Campo, { id: "m", etiqueta: "Precio", ...campo }, h(EntradaMonto, { ...MONTO, ...props })) : h(EntradaMonto, { ...MONTO, ...props }));
const attr = (html, nombre) => html.match(new RegExp(`<input[^>]*\\s${nombre}="([^"]*)"`))?.[1];

test("EntradaMonto: invalido y describidoPor por props, y los lee del Campo (#103)", () => {
  assert.equal(attr(render({ invalido: true, describidoPor: "nota" }), "aria-invalid"), "true");
  assert.equal(attr(render({ invalido: true, describidoPor: "nota" }), "aria-describedby"), "nota");
  assert.match(render({ invalido: true }), /border-destructive/);
  assert.equal(attr(render(), "aria-invalid"), undefined);
  assert.equal(attr(render(), "aria-describedby"), undefined);
  assert.equal(attr(render({}, { error: "Mal" }), "aria-invalid"), "true");
  assert.equal(attr(render({}, { error: "Mal" }), "aria-describedby"), "m-error");
  assert.equal(attr(render({}, { ayuda: "Pista" }), "aria-describedby"), "m-ayuda");
  assert.equal(attr(render({}, { ayuda: "Pista" }), "aria-invalid"), undefined);
  assert.equal(attr(render({ describidoPor: "nota m-error" }, { error: "Mal" }), "aria-describedby"), "nota m-error");
  assert.equal(attr(render({ invalido: false }, { error: "Mal" }), "aria-invalid"), undefined, "el prop explícito gana");
});

test("EntradaMonto sin error no pinta aviso propio ni cambia lo de siempre (valor, selector h-7)", () => {
  const html = render({ valor: 1234.5, monedas: ["PEN", "USD"], onMoneda() {} });
  assert.doesNotMatch(html, /role="alert"/);
  assert.match(html, /value="1,234.50"/);
  assert.match(html, /h-7/);
});


// ---- H1: el rechazo sobrevive a un padre que no acepta el null ----
test("conservaRechazo: se mantiene con null, con 0 (`v ?? 0`) y con el valor previo (el padre ignora null); solo otro número lo borra", () => {
  assert.equal(conservaRechazo(null, 2360), true);
  assert.equal(conservaRechazo(0, 2360), true, "padre `v ?? 0`");
  assert.equal(conservaRechazo(2360, 2360), true, "padre que ignora el null");
  assert.equal(conservaRechazo(100, 2360), false, "el padre pone 100 desde fuera");
  assert.equal(conservaRechazo(0, null), true);
  assert.equal(conservaRechazo(5, null), false, "estaba vacío y el padre pone 5");
  assert.equal(conservaRechazo(null, null), true);
  // Consecuencia aceptada y documentada: con un rechazo a la vista el padre no puede poner null, 0 ni el valor previo desde fuera (hay que remontar con `key`).
  assert.equal(conservaRechazo(0, 5), true);
  assert.equal(conservaRechazo(5, 5), true);
});

// ---- H6: las transiciones del rechazo (teclear, salir/Enter, valor desde fuera), por valor ----
const teclear = (e, texto, motivo, valor = 2360) => transicionRechazo(e, { tipo: "teclear", texto, motivo, valor });
test("transicionRechazo: teclear un texto ilegible lo recuerda con el valor que tenía el padre, sin avisar todavía", () => {
  const e = teclear(ESTADO_RECHAZO_INICIAL, "1,234", "ambiguo");
  assert.deepEqual(e, { rechazo: { texto: "1,234", motivo: "ambiguo", valorAlRechazar: 2360 }, avisado: false });
  assert.equal(motivoVisible(e), null);
});

test("transicionRechazo: el valor del padre al rechazar se fija la primera vez, no en cada tecla", () => {
  const e = teclear(teclear(ESTADO_RECHAZO_INICIAL, "1,234", "ambiguo", 2360), "1,2345", "decimales", 0);
  assert.equal(e.rechazo.valorAlRechazar, 2360);
  assert.equal(e.rechazo.motivo, "decimales");
  assert.equal(e.rechazo.texto, "1,2345");
});

test("transicionRechazo: salir (blur o Enter) con rechazo avisa; sin rechazo no cambia nada", () => {
  const e = transicionRechazo(teclear(ESTADO_RECHAZO_INICIAL, "1,234", "ambiguo"), { tipo: "salir" });
  assert.equal(e.avisado, true);
  assert.equal(motivoVisible(e), "ambiguo");
  assert.equal(transicionRechazo(ESTADO_RECHAZO_INICIAL, { tipo: "salir" }), ESTADO_RECHAZO_INICIAL);
});

test("transicionRechazo: ya avisado, seguir editando cambia el motivo visible; un texto legible lo borra y no se avisa en la siguiente edición", () => {
  const avisado = transicionRechazo(teclear(ESTADO_RECHAZO_INICIAL, "1,234", "ambiguo"), { tipo: "salir" });
  const otro = teclear(avisado, "1,2345", "decimales");
  assert.equal(motivoVisible(otro), "decimales");
  const bien = teclear(otro, "1,23", undefined);
  assert.deepEqual(bien, ESTADO_RECHAZO_INICIAL);
  const denuevo = teclear(bien, "1,234", "ambiguo");
  assert.equal(denuevo.avisado, false, "la segunda edición vuelve a esperar a salir del campo");
  assert.equal(motivoVisible(denuevo), null);
});

test("transicionRechazo: un valor puesto desde fuera borra rechazo y aviso; null, 0 y el previo no", () => {
  const avisado = transicionRechazo(teclear(ESTADO_RECHAZO_INICIAL, "1,234", "ambiguo"), { tipo: "salir" });
  for (const v of [null, 0, 2360]) assert.equal(transicionRechazo(avisado, { tipo: "valor", valor: v }), avisado, `valor ${v}`);
  assert.deepEqual(transicionRechazo(avisado, { tipo: "valor", valor: 100 }), ESTADO_RECHAZO_INICIAL);
  assert.equal(motivoVisible(transicionRechazo(avisado, { tipo: "valor", valor: 100 })), null, "onInvalido recibe null");
  assert.equal(transicionRechazo(ESTADO_RECHAZO_INICIAL, { tipo: "valor", valor: 100 }), ESTADO_RECHAZO_INICIAL);
});

test("la secuencia de motivos visibles (lo que recibe onInvalido) no emite por tecla: 1.234,56 no emite nada; 1,234 emite al salir y null al corregir", () => {
  const visibles = [];
  let e = ESTADO_RECHAZO_INICIAL;
  const paso = (ev) => { e = transicionRechazo(e, ev); const v = motivoVisible(e); if (visibles.at(-1) !== v && !(visibles.length === 0 && v === null)) visibles.push(v); };
  for (const [texto, motivo] of [["1", undefined], ["1.", undefined], ["1.2", undefined], ["1.23", undefined], ["1.234", "decimales"], ["1.234,", undefined], ["1.234,5", undefined], ["1.234,56", undefined]]) paso({ tipo: "teclear", texto, motivo, valor: null });
  paso({ tipo: "salir" });
  assert.deepEqual(visibles, [], "un importe válido tecleado letra a letra no emite");
  paso({ tipo: "teclear", texto: "1,234", motivo: "ambiguo", valor: null });
  assert.deepEqual(visibles, []);
  paso({ tipo: "salir" });
  paso({ tipo: "teclear", texto: "1,23", motivo: undefined, valor: null });
  assert.deepEqual(visibles, ["ambiguo", null]);
});

// ---- H3: el aviso espera a que se salga del campo ----
const TEXTOS = { ambiguo: "A", decimales: "D", negativo: "N" };
const derivar = (rechazo, extra = {}) => derivarRechazo({ rechazo, avisado: false, invalidoCampo: false, mostrarAviso: true, textos: TEXTOS, idAviso: "m-aviso", describidoPor: undefined, ...extra });

test("derivarRechazo: sin salir del campo no hay aviso, ni borde ni aria-invalid; tras salir sí", () => {
  assert.deepEqual(derivar({ motivo: "ambiguo" }), { marcado: false, aviso: null, ariaInvalid: undefined, ariaDescribedby: undefined });
  assert.deepEqual(derivar({ motivo: "ambiguo" }, { avisado: true }), { marcado: true, aviso: "A", ariaInvalid: true, ariaDescribedby: "m-aviso" });
  assert.equal(derivar({ motivo: "decimales" }, { avisado: true }).aviso, "D");
  assert.equal(derivar({ motivo: "negativo" }, { avisado: true }).aviso, "N");
  assert.deepEqual(derivar(null, { avisado: true }), { marcado: false, aviso: null, ariaInvalid: undefined, ariaDescribedby: undefined }, "sin rechazo, avisado no pinta nada");
});

test("derivarRechazo: el invalido del prop o del Campo marca siempre; los ids se suman sin repetirse", () => {
  assert.deepEqual(derivar(null, { invalidoCampo: true, describidoPor: "x-error" }), { marcado: true, aviso: null, ariaInvalid: true, ariaDescribedby: "x-error" });
  assert.equal(derivar({ motivo: "ambiguo" }, { avisado: true, describidoPor: "x-error m-aviso" }).ariaDescribedby, "x-error m-aviso");
  assert.equal(derivar({ motivo: "ambiguo" }, { avisado: true, describidoPor: "x-error" }).ariaDescribedby, "x-error m-aviso");
});

test("derivarRechazo con mostrarAviso={false}: sin mensaje propio y aria-describedby sin su id, pero el campo sigue marcado", () => {
  assert.deepEqual(derivar({ motivo: "ambiguo" }, { avisado: true, mostrarAviso: false, describidoPor: "x-error" }), { marcado: true, aviso: null, ariaInvalid: true, ariaDescribedby: "x-error" });
});

// ---- H4: el texto por defecto propone formatos que el campo acepta ----
test("el aviso de ambiguo por defecto da ejemplos que el campo acepta", () => {
  const ejemplos = [...TEXTOS_AVISO_ES.ambiguo.matchAll(/\(([\d.,]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(ejemplos, ["1234", "1.234,50"]);
  for (const d of [0, 1, 2]) assert.equal(analizarDecimal("1234", { decimales: d }).invalido, undefined, `1234 con ${d} decimales`);
  assert.equal(analizarDecimal("1.234,50", { decimales: 2 }).valor, 1234.5);
  assert.deepEqual(Object.keys(TEXTOS_AVISO_ES).sort(), ["ambiguo", "decimales", "negativo"]);
});

// ---- H5: EntradaDecimal con la misma regla ----
test("EntradaDecimal: no adivina lo ambiguo, rechaza el separador repetido y no redondea (misma regla, `negativo` no aplica porque quita el signo)", () => {
  assert.deepEqual(analizarDecimal("1,234", { decimales: 2 }), AMB);
  assert.deepEqual(analizarDecimal("1.234", { decimales: 0 }), AMB);
  assert.deepEqual(analizarDecimal("1,5,5", { decimales: 2 }), AMB);
  assert.deepEqual(analizarDecimal("1.234", { decimales: 2 }), DEC);
  assert.deepEqual(analizarDecimal("1.5", { decimales: 0 }), DEC, "antes se truncaba a 1");
  assert.equal(analizarDecimal("12,5", { decimales: 2 }).valor, 12.5);
  assert.equal(analizarDecimal("-5", { decimales: 2, permitirNegativo: true }).valor, -5);
  const decimal = readFileSync(fileURLToPath(new URL("../../src/components/formularios/entrada-decimal.tsx", import.meta.url)), "utf8");
  assert.match(decimal, /limpiarTextoDecimal\(e\.target\.value, negativo\)/, "sigue quitando el signo si `min` no admite negativos: el signo de EntradaDecimal y de StepperNumerico va en #141");
});

const { EntradaDecimal } = await cargarTsx("components/formularios/entrada-decimal");
test("EntradaDecimal sin rechazo no pinta aviso ni cambia el render", () => {
  const html = renderToStaticMarkup(h(EntradaDecimal, { id: "d", valor: 12.5, onCambio() {}, sufijo: "%" }));
  assert.doesNotMatch(html, /role="alert"/);
  assert.match(html, /value="12.5"/);
  assert.match(html, /aria-describedby="d-sufijo"/);
});

// ---- H6: los puntos de uso del estado en el componente ----
const decimalFuente = readFileSync(fileURLToPath(new URL("../../src/components/formularios/entrada-decimal.tsx", import.meta.url)), "utf8");
test("EntradaMonto y EntradaDecimal pintan el estado derivado: aviso, aria-invalid, aria-describedby, borde y texto rechazado", () => {
  for (const [nombre, fuente] of [["EntradaMonto", monto], ["EntradaDecimal", decimalFuente]]) {
    assert.match(fuente, /\{r\.aviso \? \(/, `${nombre}: el aviso se pinta`);
    assert.match(fuente, /<p id=\{r\.idAviso\} role="alert"/, `${nombre}: con id y role`);
    assert.match(fuente, /aria-invalid=\{r\.ariaInvalid\}/, `${nombre}: aria-invalid`);
    assert.match(fuente, /aria-describedby=\{(unirIds\()?r\.ariaDescribedby/, `${nombre}: aria-describedby`);
    assert.match(fuente, /r\.marcado && "border-destructive/, `${nombre}: borde rojo`);
    assert.match(fuente, /r\.textoRechazado \?\? /, `${nombre}: el texto rechazado se conserva`);
    assert.match(fuente, /r\.registrar\(/, `${nombre}: registra el rechazo`);
    assert.match(fuente, /r\.alSalir\(\)/, `${nombre}: el aviso llega al salir`);
  }
  assert.match(monto, /onCambio\(n\)/);
});

// ---- H6 (2ª ronda): el pegamento del hook, como funciones puras ----
const T = { ambiguo: "AMB", decimales: "DEC", negativo: "NEG" };
const rechazadoAvisado = transicionRechazo(teclear(ESTADO_RECHAZO_INICIAL, "1,5,5", "ambiguo"), { tipo: "salir" });
const rechazadoSinAvisar = teclear(ESTADO_RECHAZO_INICIAL, "1,5,5", "ambiguo");

test("mensajeValidez: el aviso mientras haya rechazo (aunque no se vea) y vacío sin él, que libera la validación nativa", () => {
  assert.equal(mensajeValidez(rechazadoSinAvisar, T), "AMB");
  assert.equal(mensajeValidez(rechazadoAvisado, T), "AMB");
  assert.equal(mensajeValidez(teclear(ESTADO_RECHAZO_INICIAL, "1.234", "decimales"), T), "DEC");
  assert.equal(mensajeValidez(ESTADO_RECHAZO_INICIAL, T), "", "válido o vacío no bloquea el formulario");
  assert.equal(mensajeValidez(teclear(rechazadoAvisado, "12", undefined), T), "");
});

test("emisionInvalido: solo emite cuando cambia el motivo visible, y null al desaparecer o al desmontar", () => {
  assert.equal(emisionInvalido(null, null), undefined);
  assert.equal(emisionInvalido("ambiguo", "ambiguo"), undefined, "sin duplicados (StrictMode, onInvalido en línea)");
  assert.deepEqual(emisionInvalido(null, "ambiguo"), { motivo: "ambiguo" });
  assert.deepEqual(emisionInvalido("ambiguo", "decimales"), { motivo: "decimales" });
  assert.deepEqual(emisionInvalido("ambiguo", null), { motivo: null }, "al desaparecer o al desmontar con el aviso visible");
});

test("emisionInvalido con motivoVisible: ninguna emisión por tecla; el desmontaje con el aviso visible emite null; el doble montaje de StrictMode no emite nada", () => {
  let previo = null;
  const emisiones = [];
  const aplicar = (estado) => { const e = emisionInvalido(previo, motivoVisible(estado)); if (e) { previo = e.motivo; emisiones.push(e.motivo); } };
  aplicar(ESTADO_RECHAZO_INICIAL);
  aplicar(rechazadoSinAvisar);
  assert.deepEqual(emisiones, [], "teclear un rechazo sin salir no emite");
  aplicar(rechazadoAvisado);
  assert.deepEqual(emisiones, ["ambiguo"]);
  const desmontaje = emisionInvalido(previo, null);
  assert.deepEqual(desmontaje, { motivo: null });
  // StrictMode: montar, desmontar, montar sin nada visible no emite.
  assert.equal(emisionInvalido(null, motivoVisible(ESTADO_RECHAZO_INICIAL)), undefined);
  assert.equal(emisionInvalido(null, null), undefined, "la limpieza del primer montaje");
});

// H16: Activity oculta la página con la limpieza de efectos y la muestra de nuevo con los efectos otra vez; StrictMode hace montar-limpiar-montar.
const simular = (pasos) => {
  let previo = null;
  const emitidos = [];
  for (const p of pasos) {
    const r = pasoInvalido(previo, p);
    previo = r.previo;
    if (r.emitir) emitidos.push(r.emitir.motivo);
  }
  return emitidos;
};
const V = (motivo) => ({ tipo: "visible", motivo });
const L = { tipo: "limpiar" };
test("pasoInvalido: montar, ocultar (Activity) y mostrar re-emite el motivo visible: [ambiguo, null, ambiguo]", () => {
  assert.deepEqual(simular([V(null), V("ambiguo"), L, V("ambiguo")]), ["ambiguo", null, "ambiguo"]);
  assert.deepEqual(simular([V(null), V("ambiguo"), L, V("ambiguo"), L, V("ambiguo")]), ["ambiguo", null, "ambiguo", null, "ambiguo"]);
});
test("pasoInvalido: StrictMode (montar, limpiar, montar) sin motivo visible no emite nada, y ocultar sin motivo tampoco", () => {
  assert.deepEqual(simular([V(null), L, V(null)]), []);
  assert.deepEqual(simular([V(null), L, V(null), L, V(null)]), []);
  assert.deepEqual(simular([V(null), V("ambiguo"), V(null), L, V(null)]), ["ambiguo", null], "corregido antes de ocultar: la limpieza no repite el null");
});
test("pasoInvalido: la limpieza deja previo en null y desmontar con motivo visible emite null una vez", () => {
  assert.deepEqual(pasoInvalido("negativo", { tipo: "limpiar" }), { previo: null, emitir: { motivo: null } });
  assert.deepEqual(pasoInvalido(null, { tipo: "limpiar" }), { previo: null, emitir: undefined });
  assert.deepEqual(pasoInvalido(null, V("ambiguo")), { previo: "ambiguo", emitir: { motivo: "ambiguo" } });
  assert.deepEqual(pasoInvalido("ambiguo", V("ambiguo")), { previo: "ambiguo", emitir: undefined });
});

test("emitirInvalido: llama al callback más reciente con el motivo, guarda previo y no llama si no hay nada que emitir", () => {
  const llamadas = [];
  const previo = { current: null };
  const alInvalido = { current: (m) => llamadas.push(["viejo", m]) };
  alInvalido.current = (m) => llamadas.push(["nuevo", m]);
  emitirInvalido(previo, alInvalido, { tipo: "visible", motivo: "ambiguo" });
  assert.deepEqual(llamadas, [["nuevo", "ambiguo"]], "el callback más reciente, con el motivo");
  assert.equal(previo.current, "ambiguo");
  emitirInvalido(previo, alInvalido, { tipo: "visible", motivo: "ambiguo" });
  assert.equal(llamadas.length, 1, "sin cambio no llama");
  emitirInvalido(previo, alInvalido, { tipo: "limpiar" });
  assert.deepEqual(llamadas.at(-1), ["nuevo", null]);
  assert.equal(previo.current, null);
  emitirInvalido(previo, { current: undefined }, { tipo: "visible", motivo: "decimales" });
  assert.equal(previo.current, "decimales", "sin callback guarda previo y no falla");
});

test("vistaRechazo: aplica el valor de fuera (borra rechazo, motivo visible y mensaje) y no cambia el estado con null, 0 o el previo", () => {
  const vista = (estado, valor) => vistaRechazo(estado, valor, T);
  assert.deepEqual(vista(rechazadoAvisado, 100), { estado: ESTADO_RECHAZO_INICIAL, visible: null, mensajeValidez: "" });
  for (const v of [null, 0, 2360]) assert.deepEqual(vista(rechazadoAvisado, v), { estado: rechazadoAvisado, visible: "ambiguo", mensajeValidez: "AMB" });
  assert.deepEqual(vista(rechazadoSinAvisar, 2360), { estado: rechazadoSinAvisar, visible: null, mensajeValidez: "AMB" });
  assert.equal(vista(ESTADO_RECHAZO_INICIAL, 100).estado, ESTADO_RECHAZO_INICIAL);
});

test("los avisos se traducen con `textos`, se pueden quitar con `mostrarAviso` y el hook usa las funciones puras (#44)", () => {
  assert.match(monto, /textos\?: Partial<TextosEntradaMonto>/);
  assert.match(monto, /mostrarAviso\?: boolean/);
  assert.match(monto, /onInvalido\?: \(motivo: MotivoInvalidoDecimal \| null\) => void/);
  const hook = readFileSync(fileURLToPath(new URL("../../src/components/formularios/rechazo-decimal.ts", import.meta.url)), "utf8");
  assert.match(hook, /\{ \.\.\.TEXTOS_AVISO_ES, \.\.\.textos \}/);
  assert.match(hook, /transicionRechazo\(e, \{ tipo: "teclear", texto, motivo, valor \}\)/);
  assert.match(hook, /transicionRechazo\(e, \{ tipo: "salir" \}\)/);
  // El hook solo aplica lo puro (la lógica se prueba por valor arriba): estas líneas son el único pegamento.
  assert.match(hook, /const vista = vistaRechazo\(estado, valor, textosFinales\);/);
  assert.match(hook, /if \(vista\.estado !== estado\) setEstado\(vista\.estado\);\s*const actual = vista\.estado;/);
  assert.match(hook, /input\?\.setCustomValidity\(vista\.mensajeValidez\)/);
  assert.match(hook, /emitirInvalido\(previo, alInvalido, \{ tipo: "visible", motivo: vista\.visible \}\)/);
  assert.match(hook, /useEffect\(\(\) => \(\) => emitirInvalido\(previo, alInvalido, \{ tipo: "limpiar" \}\), \[\]\)/);
  assert.match(hook, /alInvalido\.current = onInvalido;/);
  assert.match(hook, /previo\.current = paso\.previo;/);
  assert.match(hook, /@internal/);
});

test("Enter envía el formulario sin blur: los dos campos avisan con Enter y llevan el ref de la validación nativa", () => {
  for (const [nombre, fuente] of [["EntradaMonto", monto], ["EntradaDecimal", decimalFuente]]) {
    assert.match(fuente, /ref=\{conectarInput\}/, nombre);
    assert.match(fuente, /if \(e\.key === "Enter"\) r\.alSalir\(\);/, nombre);
    assert.match(fuente, /\{r\.aviso\}/, `${nombre}: el texto del aviso se pinta`);
  }
});
