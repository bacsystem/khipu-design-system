import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const COMPONENTES = join(RAIZ, "src", "components");
const TOAST = join(COMPONENTES, "feedback", "toast.tsx");

const archivos = (dir) =>
  readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    return statSync(ruta).isDirectory() ? archivos(ruta) : /\.tsx?$/.test(nombre) ? [ruta] : [];
  });

const capas = (texto) => [...texto.matchAll(/(?<![\w-])z-(\d+)\b/g)].map((m) => Number(m[1]));

// Diálogo, sheet, drawer, menús y popovers se montan en un portal al abrirse, después del de los toasts (que existe desde que carga la app).
// Con el mismo z-index gana el que va después en el DOM: el fondo de un diálogo abierto tapaba el aviso de error de su propio guardado.
test("los toasts van en una capa por encima de cualquier otro componente flotante", () => {
  const toast = readFileSync(TOAST, "utf8");
  const viewport = toast.split("\n").find((l) => l.includes("<ToastPrimitive.Viewport")) ?? "";
  const [capaToast] = capas(viewport);
  assert.ok(capaToast !== undefined, "el Viewport de los toasts debe declarar su z-index");

  const otras = archivos(COMPONENTES)
    .filter((ruta) => ruta !== TOAST)
    .flatMap((ruta) => capas(readFileSync(ruta, "utf8")).map((capa) => ({ capa, archivo: relative(RAIZ, ruta) })));
  const mayor = otras.reduce((max, o) => (o.capa > max.capa ? o : max), { capa: 0, archivo: "" });
  assert.ok(capaToast > mayor.capa, `toast z-${capaToast} debe quedar sobre z-${mayor.capa} (${mayor.archivo})`);
});
