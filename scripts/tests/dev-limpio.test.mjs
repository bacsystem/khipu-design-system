// `verificar-dev-limpio` lanza `next dev` en un grupo de procesos aparte: si al interrumpirlo no para el grupo, el servidor
// queda huérfano ocupando su puerto y el directorio (#203). Se prueba con procesos reales que ignoran SIGTERM.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as esperar } from "node:timers/promises";

const modulo = new URL("../verificar-dev-limpio.mjs", import.meta.url).href;
// Hace de `next dev`: un proceso con un hijo, ninguno de los dos sale con SIGTERM.
const nieto = `process.on("SIGTERM", () => {}); process.send?.("listo"); setInterval(() => {}, 1000);`;
const servidor = `
  process.on("SIGTERM", () => {});
  const hijo = require("node:child_process").spawn(process.execPath, ["-e", ${JSON.stringify(nieto)}], { stdio: ["ignore", "ignore", "ignore", "ipc"] });
  hijo.on("message", () => console.log("listo"));
  setInterval(() => {}, 1000);
`;
const lanzador = `
  const { lanzarEnGrupo } = await import(${JSON.stringify(modulo)});
  const { proceso } = lanzarEnGrupo(["-e", ${JSON.stringify(servidor)}], { plazo: 500, stdio: ["ignore", "pipe", "inherit"] });
  proceso.stdout.on("data", () => console.log(proceso.pid));
  setInterval(() => {}, 1000);
`;

const grupoVivo = (pid) => {
  try {
    process.kill(-pid, 0);
    return true;
  } catch (e) {
    return e.code !== "ESRCH";
  }
};

for (const senal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  test(`${senal} para el grupo entero de next dev, aunque ignore SIGTERM, y sale con 2`, { timeout: 30_000, skip: process.platform === "win32" }, async () => {
    const padre = spawn(process.execPath, ["--input-type=module", "-e", lanzador], { stdio: ["ignore", "pipe", "inherit"] });
    let grupo;
    try {
      const fin = new Promise((resolver) => padre.on("exit", (codigo, s) => resolver(codigo ?? s)));
      grupo = Number(await new Promise((resolver) => padre.stdout.once("data", (d) => resolver(String(d).trim()))));
      assert.ok(grupoVivo(grupo), "el servidor de prueba no arrancó");
      padre.kill(senal);
      assert.equal(await Promise.race([fin, esperar(10_000, "no salió", { ref: false })]), 2);
      assert.equal(grupoVivo(grupo), false, "quedan procesos huérfanos");
    } finally {
      padre.kill("SIGKILL");
      if (grupo && grupoVivo(grupo)) process.kill(-grupo, "SIGKILL");
    }
  });
}
