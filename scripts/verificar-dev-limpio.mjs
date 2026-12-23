#!/usr/bin/env node
// Arranca `next dev`, espera a que responda, lo para y falla si el árbol de git cambió: Next escribe archivos para agentes
// (AGENTS.md, CLAUDE.md) al arrancar, y `next build` no lo hace, así que solo se ve con el servidor de desarrollo (#203).
// Se compara antes y después, para poder correrlo en local con cambios sin commitear.
// Salida: 0 árbol intacto, 1 `next dev` cambió el árbol, 2 no se pudo comprobar.

import { execFileSync, spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLAZO_MS = 120_000;
// Next sincroniza esos archivos justo después de anunciar que está listo.
const MARGEN_MS = 5_000;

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

async function arrancarYParar() {
  const puerto = await puertoLibre();
  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  // Grupo de procesos propio: `next dev` lanza un hijo, y hay que parar los dos.
  const servidor = spawn(process.execPath, [next, "dev", "--port", String(puerto)], { cwd: ROOT, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  let salida = "";
  for (const flujo of [servidor.stdout, servidor.stderr]) flujo.on("data", (d) => (salida += d));
  const fin = new Promise((resolver) => servidor.on("exit", resolver));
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
    if (servidor.exitCode === null && servidor.signalCode === null) {
      process.kill(-servidor.pid, "SIGTERM");
      await fin;
    }
  }
}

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
