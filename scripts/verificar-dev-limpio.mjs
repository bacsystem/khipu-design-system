#!/usr/bin/env node
// Arranca `next dev`, espera a que responda, lo para y falla si el árbol de git cambió: Next escribe archivos para agentes
// (AGENTS.md, CLAUDE.md) al arrancar, y `next build` no lo hace, así que solo se ve con el servidor de desarrollo (#203).
// Se compara antes y después, para poder correrlo en local con cambios sin commitear.
// Salida: 0 árbol intacto, 1 `next dev` cambió el árbol, 2 no se pudo comprobar (también si se interrumpe).

import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLAZO_MS = 120_000;
// Next sincroniza esos archivos justo después de anunciar que está listo.
const MARGEN_MS = 5_000;
// Lo que se le da a `next dev` para salir con SIGTERM antes del SIGKILL.
const PLAZO_PARADA_MS = 10_000;

const estado = () => execFileSync("git", ["status", "--porcelain", "--untracked-files=all"], { cwd: ROOT, encoding: "utf8" });

const puertoLibre = () =>
  new Promise((resolver, rechazar) => {
    const servidor = createServer();
    servidor.on("error", rechazar);
    servidor.listen(0, () => {
      const { port } = servidor.address();
      servidor.close(() => resolver(port));
    });
  });

/** Manda `senal` al grupo del proceso `pid`; false si ya no queda nadie en él. */
function senalarGrupo(pid, senal) {
  try {
    process.kill(-pid, senal);
    return true;
  } catch (e) {
    if (e.code === "ESRCH") return false;
    // macOS responde EPERM mientras en el grupo solo quedan procesos sin recoger: todavía no está vacío.
    if (e.code === "EPERM") return true;
    throw e;
  }
}

async function grupoVacio(pid, plazo) {
  const limite = Date.now() + plazo;
  while (senalarGrupo(pid, 0)) {
    if (Date.now() > limite) return false;
    await esperar(100);
  }
  return true;
}

/** Para el grupo entero: SIGTERM y, si al vencer el plazo queda alguien, SIGKILL. */
async function detenerGrupo(pid, plazo) {
  senalarGrupo(pid, "SIGTERM");
  if (await grupoVacio(pid, plazo)) return;
  senalarGrupo(pid, "SIGKILL");
  if (!(await grupoVacio(pid, plazo))) throw new Error(`el grupo de procesos ${pid} sigue vivo tras SIGKILL`);
}

/**
 * Lanza `node ...args` en un grupo de procesos propio (`next dev` crea hijos) y devuelve `{ proceso, parar }`.
 * Un grupo aparte no recibe el Ctrl+C de la terminal: por eso SIGINT, SIGTERM y SIGHUP lo paran antes de salir.
 */
export function lanzarEnGrupo(args, { plazo = PLAZO_PARADA_MS, ...opciones } = {}) {
  const proceso = spawn(process.execPath, args, { ...opciones, detached: true });
  const senales = ["SIGINT", "SIGTERM", "SIGHUP"];
  let parada;
  const parar = () =>
    (parada ??= detenerGrupo(proceso.pid, plazo).finally(() => {
      for (const senal of senales) process.off(senal, interrumpir);
    }));
  function interrumpir() {
    parar()
      .catch((e) => console.error(`::error::${e.message}`))
      .finally(() => process.exit(2));
  }
  for (const senal of senales) process.on(senal, interrumpir);
  return { proceso, parar };
}

async function arrancarYParar() {
  const puerto = await puertoLibre();
  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const { proceso: servidor, parar } = lanzarEnGrupo([next, "dev", "--port", String(puerto)], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
  let salida = "";
  for (const flujo of [servidor.stdout, servidor.stderr]) flujo.on("data", (d) => (salida += d));
  try {
    const limite = Date.now() + PLAZO_MS;
    for (;;) {
      if (servidor.exitCode !== null) throw new Error(`next dev terminó con ${servidor.exitCode}:\n${salida}`);
      if (Date.now() > limite) throw new Error(`next dev no respondió en ${PLAZO_MS / 1000} s:\n${salida}`);
      const respuesta = await fetch(`http://localhost:${puerto}/ejemplo`, { signal: AbortSignal.timeout(30_000) }).catch(() => null);
      if (respuesta?.ok) break;
      await esperar(500);
    }
    await esperar(MARGEN_MS);
  } finally {
    await parar();
  }
}

async function principal() {
  try {
    const antes = estado();
    await arrancarYParar();
    const despues = estado();
    if (antes !== despues) {
      console.error(`::error::next dev cambió el árbol de trabajo.\nAntes:\n${antes || "(limpio)\n"}Después:\n${despues || "(limpio)\n"}`);
      process.exitCode = 1;
    } else {
      console.log("next dev arranca sin crear ni modificar archivos.");
    }
  } catch (e) {
    console.error(`::error::no se pudo comprobar: ${e.message}`);
    process.exitCode = 2;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) await principal();
