import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { elegirEnRango, elegirExtremo, primerMesVisible, sumarDias } from "../../src/lib/calendario.ts";
import { cargarTsx } from "./cargar-tsx.mjs";

// #120: rango de fechas en un solo calendario.
const { Calendario } = await cargarTsx("components/formularios/calendario");
const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
const ROOT = fileURLToPath(new URL("../..", import.meta.url));

const rango = (p) => renderToStaticMarkup(h(Calendario, { modo: "rango", valor: { desde: "2026-09-10", hasta: "2026-09-14" }, onElegir() {}, ...p }));
const boton = (html, iso) => html.match(new RegExp(`<td[^>]*><button[^>]*data-iso="${iso}"[^>]*>`))?.[0] ?? "";

test("elegirEnRango: empieza, cierra o reemplaza el inicio; el día pulsado siempre se puede leer del resultado", () => {
  assert.deepEqual(elegirEnRango({}, "2026-09-10"), { desde: "2026-09-10" });
  assert.deepEqual(elegirEnRango({ desde: "2026-09-10" }, "2026-09-14"), { desde: "2026-09-10", hasta: "2026-09-14" });
  assert.deepEqual(elegirEnRango({ desde: "2026-09-10" }, "2026-09-10"), { desde: "2026-09-10", hasta: "2026-09-10" });
  assert.deepEqual(elegirEnRango({ desde: "2026-09-10" }, "2026-09-02"), { desde: "2026-09-02" });
  assert.deepEqual(elegirEnRango({ desde: "2026-09-10", hasta: "2026-09-14" }, "2026-09-20"), { desde: "2026-09-20" });
  for (const t of [{}, { desde: "2026-09-10" }, { desde: "2026-09-10", hasta: "2026-09-14" }, { hasta: "2026-09-14" }]) {
    for (const dia of ["2026-09-01", "2026-09-12", "2026-09-30"]) {
      const r = elegirEnRango(t, dia);
      assert.equal(r.hasta ?? r.desde, dia);
    }
  }
});

test("elegirExtremo: desde «inicio» espera el fin; desde «fin» cierra, salvo un día anterior a desde", () => {
  const t = { desde: "2026-09-10", hasta: "2026-09-14" };
  assert.deepEqual(elegirExtremo(t, "2026-09-12", "desde"), { rango: { desde: "2026-09-12", hasta: "2026-09-14" }, cerrar: false });
  assert.deepEqual(elegirExtremo(t, "2026-09-20", "desde"), { rango: { desde: "2026-09-20", hasta: undefined }, cerrar: false });
  assert.deepEqual(elegirExtremo(t, "2026-09-20", "hasta"), { rango: { desde: "2026-09-10", hasta: "2026-09-20" }, cerrar: true });
  assert.deepEqual(elegirExtremo(t, "2026-09-10", "hasta"), { rango: { desde: "2026-09-10", hasta: "2026-09-10" }, cerrar: true });
  assert.deepEqual(elegirExtremo(t, "2026-09-02", "hasta"), { rango: { desde: "2026-09-02", hasta: "2026-09-14" }, cerrar: false });
  assert.deepEqual(elegirExtremo({}, "2026-09-02", "hasta"), { rango: { desde: undefined, hasta: "2026-09-02" }, cerrar: true });
});

test("primerMesVisible: con dos meses solo se mueve cuando el foco sale de la vista, y no abre un mes entero tras max", () => {
  assert.equal(primerMesVisible("2026-09", "2026-11", 1), "2026-11");
  assert.equal(primerMesVisible("2026-09", "2026-10", 2), "2026-09");
  assert.equal(primerMesVisible("2026-09", "2026-11", 2), "2026-10");
  assert.equal(primerMesVisible("2026-09", "2026-07", 2), "2026-07");
  assert.equal(primerMesVisible("2026-09", "2026-09", 2, undefined, "2026-09-20"), "2026-08");
  assert.equal(primerMesVisible("2026-09", "2026-09", 2, "2026-09-01", "2026-09-20"), "2026-09");
});

test("Calendario en rango: pinta el tramo, nombra los extremos y la grilla admite varios", () => {
  const html = rango();
  assert.match(html, /role="grid"[^>]*aria-multiselectable="true"/);
  for (const iso of ["2026-09-10", "2026-09-12", "2026-09-14"]) assert.match(boton(html, iso), /aria-selected="true"[^>]*bg-secondary/, iso);
  for (const iso of ["2026-09-09", "2026-09-15"]) assert.match(boton(html, iso), /aria-selected="false"/, iso);
  assert.match(boton(html, "2026-09-10"), /rounded-l-full.*aria-label="10 Set 2026, inicio"/);
  assert.match(boton(html, "2026-09-14"), /rounded-r-full.*aria-label="14 Set 2026, fin"/);
  assert.match(boton(rango({ locale: "en" }), "2026-09-10"), /aria-label="Sep 10, 2026, start"/);
  assert.match(boton(rango({ textos: { fin: "término" } }), "2026-09-14"), /, término"/);
  assert.doesNotMatch(renderToStaticMarkup(h(Calendario, { valor: "2026-09-10", onElegir() {} })), /aria-multiselectable|<td[^>]*bg-secondary/);
});

test("Calendario en rango: en el servidor pinta un solo mes aunque pida dos, y el foco puede empezar en el final", () => {
  const html = rango({ meses: 2, focoInicial: "2026-09-14" });
  assert.equal(html.match(/<table/g).length, 1);
  assert.match(boton(html, "2026-09-14"), /tabindex="0"/);
  assert.match(boton(html, "2026-09-10"), /tabindex="-1"/);
});

test("Calendario: un focoInicial que no es una fecha abre en el valor", () => {
  for (const focoInicial of ["", "2026-13-40", "mañana", undefined]) {
    assert.match(boton(rango({ focoInicial }), "2026-09-10"), /tabindex="0"/, String(focoInicial));
    const una = renderToStaticMarkup(h(Calendario, { valor: "2026-09-22", focoInicial, onElegir() {} }));
    assert.match(boton(una, "2026-09-22"), /tabindex="0"/, String(focoInicial));
  }
});

test("EntradaRangoFechas: atajos y nombres según locale, y un atajo fuera de min/max queda deshabilitado", () => {
  const html = (p) => renderToStaticMarkup(h(EntradaRangoFechas, { valor: {}, onCambio() {}, ...p }));
  assert.match(html({ locale: "en" }), />Start date.*>End date.*>Today<.*>7 days<.*>30 days<.*>This month</s);
  assert.match(html({ textosAtajos: { semana: "Semana" } }), />Semana</);
});

const ZONA = "America/Lima";
// El «hoy» de una zona: el hijo de `pintar` pinta en la suya, no en la del proceso de las pruebas (UTC en la CI).
const hoyEn = (zona) => new Intl.DateTimeFormat("en-CA", { timeZone: zona }).format(new Date());

/**
 * Pinta `EntradaRangoFechas` en otro proceso, con su zona horaria. Con `cliente`, `useSyncExternalStore` devuelve la foto del
 * navegador (tras hidratar); sin él, la del servidor. El atajo se toca antes de cargar nada que importe `react`.
 */
function pintar(props, { zona = ZONA, cliente = false } = {}) {
  const guion = `
    import { createRequire } from "node:module";
    const React = createRequire(process.cwd() + "/package.json")("react");
    if (${cliente}) React.useSyncExternalStore = (_suscribir, foto) => foto();
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { cargarTsx } = await import("./scripts/tests/cargar-tsx.mjs");
    const { EntradaRangoFechas } = await cargarTsx("components/formularios/entrada-rango-fechas");
    const html = renderToStaticMarkup(React.createElement(EntradaRangoFechas, { id: "r", valor: {}, onCambio() {}, ...${JSON.stringify(props)} }));
    process.stdout.write(html.replace(/<svg.*?<\\/svg>/g, ""));
  `;
  return execFileSync(process.execPath, ["--input-type=module", "-e", guion], { cwd: ROOT, env: { ...process.env, TZ: zona }, encoding: "utf8" });
}

// Con 25 horas entre las dos zonas, el día nunca es el mismo.
test("EntradaRangoFechas: el HTML del servidor no depende del día de su zona horaria", () => {
  const max = hoyEn("Pacific/Pago_Pago");
  const antes = pintar({ max }, { zona: "Pacific/Pago_Pago" });
  assert.equal(pintar({ max }, { zona: "Pacific/Kiritimati" }), antes);
  assert.doesNotMatch(antes, /disabled=""/);
});

test("EntradaRangoFechas: ya en el navegador, un atajo fuera de min/max queda deshabilitado y dice por qué", () => {
  const html = (p) => pintar(p, { cliente: true });
  assert.match(html({ max: "2000-01-01" }), /<button type="button" disabled="" title="Hoy: fuera de las fechas permitidas"[^>]*>Hoy</);
  assert.doesNotMatch(html({}), /disabled=""|title=/);
  // Con `max` en ayer, «7 días» empieza dentro pero termina hoy, fuera: se mira el tramo entero.
  assert.match(html({ max: sumarDias(hoyEn(ZONA), -1) }), /disabled="" title="7 días: fuera de las fechas permitidas"[^>]*>7 días</);
  // Con `min` en hoy, «Hoy» vale y los atajos que empiezan antes, no.
  const desdeHoy = html({ min: hoyEn(ZONA) });
  assert.match(desdeHoy, /disabled="" title="7 días: fuera de las fechas permitidas"[^>]*>7 días</);
  assert.match(html({ min: hoyEn(ZONA), textosAtajos: { fueraDeRango: "no disponible" } }), /title="7 días: no disponible"/);
  assert.doesNotMatch(desdeHoy, /title="Hoy:/);
  assert.doesNotMatch(html({ disabled: true }), /title=/);
  // Sin `pointer-events-none`: con él el `title` no se vería.
  assert.doesNotMatch(desdeHoy.match(/<button[^>]*>7 días</)[0], /pointer-events-none/);
});

test("EntradaRangoFechas: el clic descarta un tramo fuera de min/max aunque el botón no esté deshabilitado", () => {
  const cambios = [];
  const pulsar = (props) => {
    let arbol;
    function Sonda() {
      arbol = EntradaRangoFechas({ valor: {}, onCambio: (v) => cambios.push(v), ...props });
      return arbol;
    }
    renderToStaticMarkup(h(Sonda));
    for (const boton of arbol.props.children[1].props.children) boton.props.onClick();
  };
  pulsar({ max: "2000-01-01" });
  pulsar({ min: "2999-01-01" });
  assert.deepEqual(cambios, []);
  pulsar({});
  assert.equal(cambios.length, 4);
});

test("tipos: el calendario de una fecha compila como antes y no mezcla modos", () => {
  const dir = mkdtempSync(join(ROOT, ".tmp-calendario-"));
  try {
    writeFileSync(
      join(dir, "prueba.tsx"),
      [
        'import { Calendario } from "../src/components/formularios/calendario";',
        'const fecha = <Calendario valor="2026-09-01" onElegir={(iso: string) => iso} />;',
        'const tramo = <Calendario modo="rango" valor={{ desde: "2026-09-01" }} onElegir={(r) => r.desde} />;',
        "// @ts-expect-error sin modo, el valor es una fecha",
        'const a = <Calendario valor={{ desde: "2026-09-01" }} onElegir={() => {}} />;',
        "// @ts-expect-error en rango, el valor es un tramo",
        'const b = <Calendario modo="rango" valor="2026-09-01" onElegir={() => {}} />;',
        "export { fecha, tramo, a, b };",
      ].join("\n"),
    );
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ extends: "../tsconfig.json", compilerOptions: { noEmit: true, incremental: false }, include: ["prueba.tsx"] }));
    execFileSync(process.execPath, [join(ROOT, "node_modules", "typescript", "bin", "tsc"), "-p", dir], { cwd: ROOT, stdio: "pipe" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("tipos: `PropsEntradaFecha` es lo que acepta `EntradaFecha`, sin lo interno", () => {
  const dir = mkdtempSync(join(ROOT, ".tmp-entrada-fecha-"));
  try {
    writeFileSync(
      join(dir, "prueba.tsx"),
      [
        'import type { ComponentProps } from "react";',
        'import { EntradaFecha, type PropsEntradaFecha } from "../src/components/formularios/entrada-fecha";',
        "type Igual<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;",
        'type Claves = "id" | "valor" | "onCambio" | "min" | "max" | "disabled" | "placeholder" | "limpiable" | "etiquetaLimpiar" | "locale" | "nombre" | "conVistaPrevia" | "variante" | "enBarra" | "invalido" | "describidoPor" | "etiqueta" | "className";',
        "const claves: Igual<keyof PropsEntradaFecha, Claves> = true;",
        "const firma: Igual<ComponentProps<typeof EntradaFecha>, PropsEntradaFecha> = true;",
        'const solo = <EntradaFecha id="f" />;',
        "// @ts-expect-error `id` sigue siendo obligatorio",
        "const sinId = <EntradaFecha />;",
        "// @ts-expect-error `contenido` es de `EntradaFechaBase`",
        'const interno = <EntradaFecha id="f" contenido={() => null} />;',
        "export { claves, firma, solo, sinId, interno };",
      ].join("\n"),
    );
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ extends: "../tsconfig.json", compilerOptions: { noEmit: true, incremental: false }, include: ["prueba.tsx"] }));
    execFileSync(process.execPath, [join(ROOT, "node_modules", "typescript", "bin", "tsc"), "-p", dir], { cwd: ROOT, stdio: "pipe" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
