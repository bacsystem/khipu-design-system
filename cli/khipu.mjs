#!/usr/bin/env node
// CLI estilo shadcn/ui para copiar componentes de khipu-design-system a un proyecto consumidor,
// sin publicar el design system como paquete npm. Se ejecuta desde una copia local del repo
// (clonado, o vía `npx github:bacsystem/khipu-design-system add <componente>`), y escribe los
// archivos directamente en el `cwd` desde el que se invoca — que debe ser la raíz del proyecto
// consumidor (Next.js + Tailwind v4, con el alias "@/*" -> "./src/*", ver README §Usarlo en tu
// proyecto).
//
// Uso:
//   node cli/khipu.mjs list [categoria]
//   node cli/khipu.mjs add <componente...> [--force]
//   node cli/khipu.mjs verificar [tipografia|alturas|estilos|iconos ...] [--dir <ruta>...] [--baseline <json>] [--podar]
//
// El registro (registry/registry.json) no está en git: lo genera `prepare` (o `npm run registry:build`) a partir
// de los imports reales del código — nunca se edita a mano. Si falta, se calcula en memoria.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { porNombre } from "./resolver.mjs";
import { ayudaVerificar, ejecutarVerificar } from "./verificar.mjs";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CWD = process.cwd();

function cargarJson(ruta) {
  return JSON.parse(readFileSync(ruta, "utf8"));
}

// registry/registry.json no está en git: lo generan `prepare` y `npm run registry:build`. Si falta (clon sin `npm install`)
// y el repo trae el script, se calcula en memoria con el mismo código; si no, se dice cómo generarlo.
async function cargarRegistro() {
  const ruta = join(REPO_ROOT, "registry", "registry.json");
  if (existsSync(ruta)) return cargarJson(ruta);
  const script = join(REPO_ROOT, "scripts", "build-registry.mjs");
  if (existsSync(script)) return { items: (await import(pathToFileURL(script).href)).construirRegistro() };
  console.error("No encuentro registry/registry.json. Se crea al instalar el paquete (`prepare`): reinstálalo, y con pnpm 10+ aprueba antes el script de build de khipu-design-system (`pnpm approve-builds`). En un clon del repo: `npm run registry:build`.");
  process.exit(1);
}
let registro; // se carga al ejecutar list/add (verificar no lo necesita)
const pkgKhipu = cargarJson(join(REPO_ROOT, "package.json"));

function resolverConDependencias(nombres) {
  const claves = new Set();
  const pendientes = [...nombres];
  const noEncontrados = [];
  const ambiguos = new Map();

  while (pendientes.length) {
    const actual = pendientes.pop();
    const { clave, ambiguas } = porNombre(registro.items, actual);
    if (ambiguas) {
      ambiguos.set(actual, ambiguas);
      continue;
    }
    const item = registro.items[clave];
    if (!item) {
      if (!noEncontrados.includes(actual)) noEncontrados.push(actual);
      continue;
    }
    if (claves.has(clave)) continue;
    claves.add(clave);
    pendientes.push(...item.registryDependencies);
  }
  return { claves: [...claves], noEncontrados, ambiguos };
}

// El nombre corto, o la clave completa si el nombre está en más de un item: así se ve qué pedir.
function etiqueta(clave) {
  const { name } = registro.items[clave];
  return Object.values(registro.items).filter((item) => item.name === name).length > 1 ? clave : name;
}

function agruparPorCategoria() {
  const grupos = {};
  for (const [clave, item] of Object.entries(registro.items)) {
    (grupos[item.category] ??= []).push(etiqueta(clave));
  }
  for (const nombres of Object.values(grupos)) nombres.sort();
  return grupos;
}

function comandoList(filtro) {
  const grupos = agruparPorCategoria();
  const categorias = filtro ? [filtro] : Object.keys(grupos).sort();
  for (const categoria of categorias) {
    const nombres = grupos[categoria];
    if (!nombres) {
      console.log(`Categoría desconocida: "${categoria}". Usa una de: ${Object.keys(grupos).sort().join(", ")}`);
      continue;
    }
    console.log(`\n${categoria}/`);
    for (const nombre of nombres) console.log(`  ${nombre}`);
  }
  console.log(`\n${Object.keys(registro.items).length} componentes en total. Instala con: node cli/khipu.mjs add <nombre> [<nombre>...]`);
}

function comandoAdd(nombres, { force }) {
  if (!nombres.length) {
    console.error("Uso: node cli/khipu.mjs add <componente> [<componente>...] [--force]");
    process.exitCode = 1;
    return;
  }

  const { claves, noEncontrados, ambiguos } = resolverConDependencias(nombres);
  if (noEncontrados.length) console.error(`No se encontró: ${noEncontrados.join(", ")}. Usa "node cli/khipu.mjs list" para ver los nombres disponibles.`);
  for (const [nombre, opciones] of ambiguos) console.error(`"${nombre}" es ambiguo: hay ${opciones.join(" y ")}. Pide uno por su clave completa: add ${opciones[0]}`);
  if (noEncontrados.length || ambiguos.size) {
    process.exitCode = 1;
    return;
  }

  const copiados = [];
  const saltados = [];
  const dependenciasNpm = new Set();

  for (const clave of claves) {
    const item = registro.items[clave];
    for (const dep of item.dependencies) dependenciasNpm.add(dep);
    for (const archivo of item.files) {
      const origen = join(REPO_ROOT, archivo);
      const destino = join(CWD, archivo);
      if (existsSync(destino) && !force) {
        saltados.push(archivo);
        continue;
      }
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, readFileSync(origen));
      copiados.push(archivo);
    }
  }

  console.log(`\nComponentes resueltos (con dependencias): ${claves.map(etiqueta).join(", ")}\n`);
  if (copiados.length) {
    console.log("Copiados:");
    for (const f of copiados) console.log(`  + ${f}`);
  }
  if (saltados.length) {
    console.log("\nYa existían (sin tocar — usa --force para sobrescribir):");
    for (const f of saltados) console.log(`  = ${f}`);
  }

  if (dependenciasNpm.size) {
    const conVersion = [...dependenciasNpm].sort().map((dep) => {
      // React, Next, base-ui y next-themes son peerDependencies; los iconos del kit son @phosphor-icons/react (dependencia); lucide-react ya no es peer desde 0.6.0.
      const version = pkgKhipu.dependencies?.[dep] ?? pkgKhipu.peerDependencies?.[dep];
      return version ? `${dep}@${version}` : dep;
    });
    console.log(`\nInstala las dependencias de npm que falten:\n  npm i ${conVersion.join(" ")}`);
  }

  console.log(
    "\nRecuerda (una sola vez por proyecto, ver README §Usarlo en tu proyecto):" +
      "\n  1. Pega en tu globals.css (después de @import \"tailwindcss\") src/styles/tokens.css y src/styles/theme.css." +
      "\n  2. Envuelve la app con <Providers> y carga las fuentes como en src/app/layout.tsx." +
      '\n  3. Alias "@/*": ["./src/*"] en tsconfig.json.' +
      "\n  4. Los componentes animados necesitan `motion`; los iconos del kit son `@phosphor-icons/react`.",
  );
}

const [, , comando, ...resto] = process.argv;
const force = resto.includes("--force") || resto.includes("-f");
const argumentos = resto.filter((a) => a !== "--force" && a !== "-f");

switch (comando) {
  case "list":
    registro = await cargarRegistro();
    comandoList(argumentos[0]);
    break;
  case "add":
    registro = await cargarRegistro();
    comandoAdd(argumentos, { force });
    break;
  case "verificar":
    process.exitCode = ejecutarVerificar(resto);
    break;
  default:
    console.log(
      "khipu-design-system CLI\n\n" +
        "  node cli/khipu.mjs list [categoria]        Lista los componentes disponibles\n" +
        "  node cli/khipu.mjs add <nombre...> [-f]    Copia un componente y sus dependencias a este proyecto\n" +
        ayudaVerificar(),
    );
    if (comando) process.exitCode = 1;
}
