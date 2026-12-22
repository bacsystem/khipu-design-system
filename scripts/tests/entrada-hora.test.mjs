import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { analizarHora, cambiarFechaHora, estadoFechaHora, filtrarHoras, formatearHora, limitesHoraDelDia, listaHoras, mensajeValidezHora, motivoVisibleHora, partirFechaHora, recuperable, salirHora, segundosDelDia, sincronizarFechaHora, sincronizarHora, teclearHora, unirFechaHora } from "../../src/lib/hora.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

// #112: EntradaHora y EntradaFechaHora. Sin DOM: la lógica en lib/hora y el primer pintado de los componentes.
const { Campo } = await cargarTsx("components/formularios/campo");
const { EntradaHora } = await cargarTsx("components/formularios/entrada-hora");
const { EntradaFechaHora } = await cargarTsx("components/formularios/entrada-fecha-hora");

const valor = (texto, opciones) => analizarHora(texto, opciones).valor;
const motivo = (texto, opciones) => analizarHora(texto, opciones).motivo;

test("24 h: h:mm o hh:mm; el valor sale con dos cifras", () => {
  assert.equal(valor("9:30"), "09:30");
  assert.equal(valor("09:30"), "09:30");
  assert.equal(valor("00:00"), "00:00");
  assert.equal(valor("23:59"), "23:59");
  assert.deepEqual(analizarHora("  "), { valor: "", motivo: null });
});

test("no adivina: lo incompleto o imposible es formato", () => {
  for (const texto of ["1", "930", "9:3", "24:00", "12:60", "10:30 pm", "a", "10:30:00", "-1:00", "10.30"]) {
    assert.deepEqual(analizarHora(texto), { valor: "", motivo: "formato" }, texto);
  }
});

test("segundos: el valor los lleva siempre y se pueden teclear", () => {
  assert.equal(valor("10:30", { segundos: true }), "10:30:00");
  assert.equal(valor("10:30:45", { segundos: true }), "10:30:45");
  assert.equal(motivo("10:30:60", { segundos: true }), "formato");
});

test("ciclo 12: exige el sufijo y la hora de 1 a 12; el valor sigue en 24 h", () => {
  const c = { ciclo: "12" };
  assert.equal(valor("12:00 a. m.", c), "00:00");
  assert.equal(valor("12:00 p. m.", c), "12:00");
  assert.equal(valor("2:05 p.m.", c), "14:05");
  assert.equal(valor("2:05PM", c), "14:05");
  assert.equal(valor("11:59 am", c), "11:59");
  for (const texto of ["14:00", "2:00", "0:30 am", "13:00 pm", "10:00 xx"]) assert.equal(motivo(texto, c), "formato", texto);
  assert.equal(valor("3:00 tarde", { ciclo: "12", am: "mañana", pm: "tarde" }), "15:00");
  assert.equal(motivo("3:00 pm", { ciclo: "12", am: "mañana", pm: "tarde" }), "formato");
});

test("min y max son inclusive; fuera de ellos es rango", () => {
  const limites = { min: "08:00", max: "18:00" };
  assert.equal(valor("08:00", limites), "08:00");
  assert.equal(valor("18:00", limites), "18:00");
  assert.deepEqual(analizarHora("07:59", limites), { valor: "", motivo: "rango" });
  assert.deepEqual(analizarHora("18:01", limites), { valor: "", motivo: "rango" });
  assert.equal(valor("07:00", { min: "basura" }), "07:00", "un límite que no es hora se ignora");
  assert.equal(motivo("10:00", { segundos: true, max: "09:59:59" }), "rango");
});

test("formatearHora: 12 h y 24 h; lo que no es hora se ve tal cual", () => {
  assert.equal(formatearHora("00:05", { ciclo: "12" }), "12:05 a. m.");
  assert.equal(formatearHora("12:00", { ciclo: "12" }), "12:00 p. m.");
  assert.equal(formatearHora("23:00:09", { ciclo: "12", segundos: true, pm: "PM" }), "11:00:09 PM");
  assert.equal(formatearHora("09:30"), "09:30");
  assert.equal(formatearHora("10:30:00"), "10:30:00", "con segundos sin pedirlos no se recorta");
  assert.equal(formatearHora("nada"), "nada");
});

test("lo que se escribe se vuelve a leer igual, en los dos ciclos", () => {
  for (const ciclo of ["12", "24"]) {
    for (const v of listaHoras({ paso: 7 })) assert.equal(valor(formatearHora(v, { ciclo }), { ciclo }), v);
  }
});

test("listaHoras: desde min cada paso minutos hasta max", () => {
  assert.equal(listaHoras().length, 48);
  assert.equal(listaHoras({ paso: 15 }).length, 96);
  assert.deepEqual(listaHoras({ paso: 30, min: "08:10", max: "09:40" }), ["08:10", "08:40", "09:10", "09:40"]);
  assert.deepEqual(listaHoras({ paso: 60, min: "22:00" }), ["22:00", "23:00"]);
  assert.deepEqual(listaHoras({ paso: 60, segundos: true, max: "01:00" }), ["00:00:00", "01:00:00"]);
  assert.deepEqual(listaHoras({ paso: 1, min: "10:00:30", max: "10:02" }), ["10:01", "10:02"], "sin segundos no ofrece algo antes de min");
  assert.deepEqual(listaHoras({ min: "23:59", max: "00:00" }), []);
  for (const paso of [0, -5, 1.5, Number.NaN]) assert.equal(listaHoras({ paso }).length, 48, `paso ${paso}`);
});

test("filtrarHoras: por el comienzo, sin contar el cero inicial", () => {
  const horas = ["01:00", "09:00", "09:30", "10:00", "19:00"];
  assert.deepEqual(filtrarHoras(horas, "9"), ["09:00", "09:30"]);
  assert.deepEqual(filtrarHoras(horas, "09:3"), ["09:30"]);
  assert.deepEqual(filtrarHoras(horas, "1"), ["01:00", "10:00", "19:00"]);
  assert.deepEqual(filtrarHoras(["2:00 p. m.", "2:00 a. m."], "2:00p"), ["2:00 p. m."]);
});

test("fecha y hora: partir, unir y límites del día", () => {
  assert.deepEqual(partirFechaHora("2026-09-15T14:30"), { fecha: "2026-09-15", hora: "14:30" });
  for (const v of ["", undefined, "2026-09-15", "2026-09-15T25:00", "2026-09-15T14:30Z", "2026-09-15T14:30:00"]) {
    assert.deepEqual(partirFechaHora(v), { fecha: "", hora: "" }, String(v));
  }
  assert.equal(unirFechaHora("2026-09-15", "14:30"), "2026-09-15T14:30");
  assert.equal(unirFechaHora("2026-09-15", ""), "");
  assert.equal(unirFechaHora("", "14:30"), "");
  const min = "2026-09-15T09:00";
  const max = "2026-09-20T18:00";
  assert.equal(unirFechaHora("2026-09-15", "09:00", min, max), min);
  assert.equal(unirFechaHora("2026-09-15", "08:59", min, max), "");
  assert.equal(unirFechaHora("2026-09-20", "18:01", min, max), "");
  assert.deepEqual(limitesHoraDelDia("2026-09-15", min, max), { min: "09:00", max: undefined });
  assert.deepEqual(limitesHoraDelDia("2026-09-17", min, max), { min: undefined, max: undefined });
  assert.deepEqual(limitesHoraDelDia("2026-09-20", min, max), { min: undefined, max: "18:00" });
  assert.deepEqual(limitesHoraDelDia("", min, max), { min: undefined, max: undefined });
  for (const fuera of ["2026-09-14", "2026-09-21"]) assert.deepEqual(listaHoras(limitesHoraDelDia(fuera, min, max)), [], fuera);
  assert.equal(segundosDelDia("10:00"), 36000);
});

test("sincronizarHora: lo tecleado sigue mientras `valor` sea lo emitido; uno de fuera lo descarta", () => {
  const borrador = { texto: "9:30", emitido: "09:30", avisado: false };
  const estado = { visto: "", borrador };
  assert.equal(sincronizarHora(estado, ""), estado, "sin cambio, el mismo objeto");
  const aceptado = sincronizarHora(estado, "09:30");
  assert.deepEqual(aceptado, { visto: "09:30", borrador });
  assert.equal(sincronizarHora(aceptado, "09:30"), aceptado, "converge");
  assert.deepEqual(sincronizarHora(estado, "10:00"), { visto: "10:00", borrador: null });
});

test("sincronizarFechaHora: conserva la parte elegida tras emitir \"\" y siempre converge", () => {
  const completo = estadoFechaHora("2026-09-15T14:30");
  assert.equal(sincronizarFechaHora(completo, "2026-09-15T14:30"), completo);
  const emitido = { ...completo, hora: "15:00", emitido: "2026-09-15T15:00" };
  const aceptado = sincronizarFechaHora(emitido, "2026-09-15T15:00");
  assert.equal(aceptado.hora, "15:00");
  assert.equal(sincronizarFechaHora(aceptado, "2026-09-15T15:00"), aceptado, "converge: otro objeto sería un bucle de render");
  const aMedias = sincronizarFechaHora({ ...completo, hora: "", emitido: "" }, "");
  assert.deepEqual([aMedias.visto, aMedias.fecha, aMedias.hora], ["", "2026-09-15", ""], "la fecha no se pierde");
  assert.equal(sincronizarFechaHora(aMedias, ""), aMedias);
  const deFuera = sincronizarFechaHora(completo, "2026-10-01T08:00");
  assert.deepEqual([deFuera.fecha, deFuera.hora], ["2026-10-01", "08:00"]);
  assert.equal(sincronizarFechaHora(deFuera, "2026-10-01T08:00"), deFuera);
});

// Los efectos y los manejadores no se ejecutan sin DOM: la regla se prueba como función pura y, en el fuente, que el componente la use.
const fuente = (nombre) => readFileSync(new URL(`../../src/components/formularios/${nombre}.tsx`, import.meta.url), "utf8").replaceAll("\r\n", "\n");

test("teclearHora: emite lo válido, \"\" si no sirve, y el aviso ya a la vista sigue mientras no sirva", () => {
  assert.deepEqual(teclearHora(null, "9:30"), { texto: "9:30", emitido: "09:30", avisado: false });
  assert.deepEqual(teclearHora(null, "9:"), { texto: "9:", emitido: "", avisado: false });
  const avisado = { texto: "9", emitido: "", avisado: true };
  assert.equal(teclearHora(avisado, "9:").avisado, true);
  assert.equal(teclearHora(avisado, "9:30").avisado, false);
  assert.match(fuente("entrada-hora"), /const siguiente = teclearHora\(borrador, nuevo, opciones\);\s+setBorrador\(siguiente\);\s+onCambio\?\.\(siguiente\.emitido\);/);
});

test("el aviso espera a salir del campo (motivoVisibleHora)", () => {
  assert.equal(motivoVisibleHora({ texto: "1", emitido: "", avisado: false }, "formato"), null);
  assert.equal(motivoVisibleHora({ texto: "1", emitido: "", avisado: true }, "formato"), "formato");
  assert.equal(motivoVisibleHora(null, "rango"), "rango", "un valor de fuera se marca enseguida");
  assert.match(fuente("entrada-hora"), /const visible = motivoVisibleHora\(borrador, leido\.motivo\);/);
});

test("al salir, lo inválido se conserva y se avisa; lo válido se suelta (salirHora)", () => {
  const malo = { texto: "25:00", emitido: "", avisado: false };
  assert.deepEqual(salirHora(malo, "formato"), { ...malo, avisado: true });
  assert.equal(salirHora({ texto: "9:30", emitido: "09:30", avisado: false }, null), null);
  assert.equal(salirHora(null, "rango"), null);
  assert.match(fuente("entrada-hora"), /setBorrador\(salirHora\(borrador, leido\.motivo\)\);/);
});

test("al cambiar min/max, lo rechazado que ya sirve se entrega (recuperable + onCambio)", () => {
  const rechazado = { texto: "08:30", emitido: "", avisado: true };
  assert.equal(recuperable(rechazado, analizarHora("08:30").valor), "08:30");
  assert.equal(recuperable(rechazado, analizarHora("08:30", { min: "09:00" }).valor), "");
  assert.equal(recuperable({ texto: "08:30", emitido: "08:30", avisado: false }, "08:30"), "", "lo ya entregado no se repite");
  assert.equal(recuperable(null, "08:30"), "");
  assert.match(fuente("entrada-hora"), /const recuperado = recuperable\(borrador, leido\.valor\);/);
  assert.match(fuente("entrada-hora"), /^\s*if \(recuperado\) cambiar\.current\?\.\(recuperado\);$/m);
});

test("lo inválido bloquea el <form> nativo (mensajeValidezHora + setCustomValidity)", () => {
  assert.equal(mensajeValidezHora("formato", "Mal"), "Mal");
  assert.equal(mensajeValidezHora("rango", "Mal"), "Mal");
  assert.equal(mensajeValidezHora(null, "Mal"), "");
  assert.match(fuente("entrada-hora"), /const validez = mensajeValidezHora\(leido\.motivo, t\.invalido\);/);
  assert.match(fuente("entrada-hora"), /^\s*input\?\.setCustomValidity\(validez\);$/m);
});

test("cambiarFechaHora: lo que se emite respeta min/max", () => {
  const estado = estadoFechaHora("2026-09-15T14:30");
  const limites = ["2026-09-15T09:00", "2026-09-20T18:00"];
  assert.equal(cambiarFechaHora(estado, { hora: "10:00" }, ...limites).emitido, "2026-09-15T10:00");
  const fuera = cambiarFechaHora(estado, { hora: "08:00" }, ...limites);
  assert.deepEqual([fuera.emitido, fuera.fecha, fuera.hora], ["", "2026-09-15", "08:00"]);
  assert.equal(cambiarFechaHora(estado, { fecha: "2026-09-21" }, ...limites).emitido, "");
  assert.match(fuente("entrada-fecha-hora"), /const siguiente = cambiarFechaHora\(actual, parte, min, max\);\s+setEstado\(siguiente\);\s+onCambio\?\.\(siguiente\.emitido\);/);
});

const pintar = (Componente, props) => renderToStaticMarkup(h(Componente, { id: "x", ...props }));
const campoTexto = (html, id = "x") => html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`))[0];
const oculto = (html) => html.match(/<input type="hidden"[^>]*>/)?.[0];

test("EntradaHora: escribe el valor en 24 h o 12 h y `nombre` envía siempre 24 h", () => {
  assert.match(campoTexto(pintar(EntradaHora, { valor: "14:30" })), /value="14:30"/);
  const doce = pintar(EntradaHora, { valor: "14:30", ciclo: "12", nombre: "hora" });
  assert.match(campoTexto(doce), /value="2:30 p\. m\."/);
  assert.match(oculto(doce), /name="hora" value="14:30"/);
  assert.match(campoTexto(pintar(EntradaHora, { valor: "14:30", ciclo: "12", locale: "en" })), /value="2:30 PM"/);
  assert.match(campoTexto(pintar(EntradaHora, {})), /class="[^"]*\bh-control\b/);
});

test("EntradaHora: un valor fuera de rango se marca, avisa y no se envía", () => {
  const html = pintar(EntradaHora, { valor: "07:00", min: "08:00", nombre: "hora", textos: { invalido: "Fuera de horario" } });
  assert.match(campoTexto(html), /aria-invalid="true"/);
  assert.match(campoTexto(html), /aria-describedby="x-aviso"/);
  assert.match(html, /<p id="x-aviso" role="alert"[^>]*>Fuera de horario<\/p>/);
  assert.match(oculto(html), /value=""/);
  const sinAviso = pintar(EntradaHora, { valor: "07:00", min: "08:00", mostrarAviso: false });
  assert.doesNotMatch(sinAviso, /x-aviso/);
  assert.match(campoTexto(sinAviso), /aria-invalid="true"/);
});

test("EntradaHora: enlaza con su Campo y traduce sus botones", () => {
  const html = renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "Hora", error: "Falta" }, h(EntradaHora, { id: "x" })));
  assert.match(campoTexto(html), /aria-invalid="true"/);
  assert.match(campoTexto(html), /aria-describedby="x-error"/);
  const en = pintar(EntradaHora, { valor: "10:00", locale: "en", limpiable: true });
  assert.match(en, /aria-label="Open the times"/);
  assert.match(en, /aria-label="Clear time"/);
  assert.doesNotMatch(pintar(EntradaHora, { valor: "10:00" }), /Quitar la hora/, "sin limpiable no hay ✕");
  assert.doesNotMatch(pintar(EntradaHora, { limpiable: true }), /Quitar la hora/, "sin hora no hay ✕");
  assert.doesNotMatch(pintar(EntradaHora, { valor: "10:00", limpiable: true, disabled: true }), /Quitar la hora/);
});

test("EntradaFechaHora: reparte el valor en sus dos partes y envía uno solo", () => {
  const html = pintar(EntradaFechaHora, { valor: "2026-09-15T14:30", nombre: "cita" });
  assert.match(html, /15 Set 2026/);
  assert.match(campoTexto(html, "x-hora"), /value="14:30"/);
  assert.match(campoTexto(html, "x-hora"), /aria-label="Hora"/);
  assert.match(oculto(html), /name="cita" value="2026-09-15T14:30"/);
  assert.equal(html.match(/type="hidden"/g).length, 1);
  assert.match(oculto(pintar(EntradaFechaHora, { nombre: "cita" })), /value=""/);
});

test("EntradaFechaHora: fuera de min/max no envía el valor y marca la parte que sobra", () => {
  const hora = pintar(EntradaFechaHora, { valor: "2026-09-15T08:00", min: "2026-09-15T09:00", nombre: "cita" });
  assert.match(oculto(hora), /value=""/);
  assert.match(campoTexto(hora, "x-hora"), /aria-invalid="true"/);
  const fecha = pintar(EntradaFechaHora, { valor: "2026-09-14T10:00", min: "2026-09-15T09:00", nombre: "cita" });
  assert.match(oculto(fecha), /value=""/);
  assert.match(fecha.match(/<button[^>]*id="x"[^>]*>/)[0], /aria-invalid="true"/);
  assert.match(campoTexto(fecha, "x-hora"), /aria-invalid="true"/);
});

test("EntradaFechaHora: el error del Campo llega a las dos partes", () => {
  const html = renderToStaticMarkup(h(Campo, { id: "x", etiqueta: "Cita", error: "Falta" }, h(EntradaFechaHora, { id: "x" })));
  for (const nodo of [html.match(/<button[^>]*id="x"[^>]*>/)[0], campoTexto(html, "x-hora")]) {
    assert.match(nodo, /aria-invalid="true"/);
    assert.match(nodo, /aria-describedby="x-error"/);
  }
});
