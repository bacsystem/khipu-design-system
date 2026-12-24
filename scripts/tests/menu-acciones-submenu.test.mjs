// Submenús de `MenuAcciones` (#117). El menú no se monta sin navegador (portales): las piezas de `ui/menu` se sustituyen por nombres y se
// recorre el árbol que devuelve `ItemAccion`.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Fragment } from "react";
import ts from "typescript";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const fuente = readFileSync(join(RAIZ, "src/components/navegacion/menu-acciones.tsx"), "utf8");
const js = ts
  .transpileModule(fuente, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
  .outputText.replace(/^import .*$/gm, "")
  .replace(/export function MenuAcciones/, "function MenuAcciones");
const piezas = ["Menu", "MenuContent", "MenuItem", "MenuLinkItem", "MenuSeparator", "MenuTrigger", "MenuSubmenu", "MenuSubmenuTrigger", "MenuSubmenuContent", "DotsThreeIcon"];
const dir = join(RAIZ, "node_modules/.cache/khipu-tests");
mkdirSync(dir, { recursive: true });
const archivo = join(dir, `menu-submenu-${process.pid}.mjs`);
writeFileSync(
  archivo,
  `import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";\nconst useId = () => "x";\nconst OBJETIVO_TACTIL = ""; const cn = (...c) => c.join(" ");\n${piezas.map((p) => `const ${p} = "${p}";`).join("\n")}\n${js}\nexport { ItemAccion };`,
);
const modulo = await import(pathToFileURL(archivo).href);
const { ItemAccion, tipoAccion } = modulo;

// `Tipo(prop=valor)[hijos]`, expandiendo los componentes propios. Las funciones se ven como lo que son.
function ver(nodo) {
  if (nodo == null || nodo === false) return "";
  if (Array.isArray(nodo)) return nodo.map(ver).filter(Boolean).join(" ");
  if (typeof nodo !== "object") return `"${nodo}"`;
  const { type, props } = nodo;
  if (typeof type === "function" && type.name !== "Icono") return ver(type(props));
  if (type === Fragment || type === "span") return ver(props.children);
  const atributos = Object.entries(props)
    .filter(([k, v]) => k !== "children" && v !== undefined)
    .map(([k, v]) => `${k}=${typeof v === "function" ? "fn" : v}`);
  const hijos = ver(props.children);
  return `${typeof type === "function" ? type.name : type}${atributos.length ? `(${atributos.join(" ")})` : ""}${hijos ? `[${hijos}]` : ""}`;
}
const pintar = (accion) => ver(ItemAccion({ accion }));
const Icono = () => null;
const nada = () => {};

// Lo que ya pintaba `ItemAccion` antes de los submenús.
test("sin `hijos` todo queda igual", () => {
  assert.equal(pintar({ label: "Ver", href: "/v", icon: Icono, title: "t" }), 'MenuLinkItem(href=/v title=t)[Icono "Ver"]');
  assert.equal(pintar({ label: "Anular", destructiva: true, separador: true, onClick: nada }), 'MenuSeparator MenuItem(variant=destructive onClick=fn)["Anular"]');
  assert.equal(
    pintar({ label: "Borrar", disabled: true, ayuda: "Recházala primero" }),
    'MenuItem(variant=default disabled=true aria-describedby=x)["Borrar"] p(id=x aria-hidden=true className=-mt-0.5 px-2.5 pb-1.5 text-etiqueta text-muted-foreground)["Recházala primero"]',
  );
  assert.equal(pintar({ label: "Ver", href: "/v", hijos: [] }), 'MenuLinkItem(href=/v)["Ver"]');
});

test("tipoAccion: con hijos es un submenú aunque traiga href y onClick; [] es una acción normal", () => {
  const hijos = [{ label: "PDF" }];
  assert.equal(tipoAccion({ label: "a", href: "/x", onClick: nada, hijos }), "submenu");
  assert.equal(tipoAccion({ label: "a", href: "/x", hijos: [] }), "enlace");
  assert.equal(tipoAccion({ label: "a", hijos: [] }), "boton");
  assert.equal(tipoAccion({ label: "a", href: "/x" }), "enlace");
  assert.equal(tipoAccion({ label: "a" }), "boton");
});

test("una acción con hijos pinta el submenú con un ítem por hijo, en orden, sin su onClick ni destructiva", () => {
  const html = pintar({
    label: "Exportar",
    icon: Icono,
    title: "t",
    separador: true,
    destructiva: true,
    href: "/x",
    onClick: nada,
    hijos: [{ label: "PDF", onClick: nada }, { label: "Ver", href: "/v" }, { label: "Borrar", destructiva: true, separador: true }],
  });
  assert.equal(
    html,
    'MenuSeparator MenuSubmenu[MenuSubmenuTrigger(title=t)[Icono "Exportar"] MenuSubmenuContent(className=min-w-44)[MenuItem(variant=default onClick=fn)["PDF"] MenuLinkItem(href=/v)["Ver"] MenuSeparator MenuItem(variant=destructive)["Borrar"]]]',
  );
});

test("el disparador conserva disabled y la ayuda enlazada", () => {
  const html = pintar({ label: "Estado", disabled: true, ayuda: "Próximamente", hijos: [{ label: "Anulado" }] });
  assert.match(html, /^MenuSubmenu\[MenuSubmenuTrigger\(disabled=true aria-describedby=x\)\["Estado"\]/);
  assert.match(html, /\] p\(id=x [^)]*\)\["Próximamente"\]$/);
});

test("un hijo con hijos se anida otra vez", () => {
  const html = pintar({ label: "A", hijos: [{ label: "B", hijos: [{ label: "C" }] }] });
  assert.match(html, /MenuSubmenuContent\([^)]*\)\[MenuSubmenu\[MenuSubmenuTrigger\["B"\] MenuSubmenuContent\([^)]*\)\[MenuItem\(variant=default\)\["C"\]\]\]\]\]$/);
});

// `ui/menu` no se puede montar sin navegador: se fija en el fuente lo que el contrato pide de las piezas.
test("el submenú sale en inline-end, con sus valores por defecto, y el caret es decorativo y gira en RTL", () => {
  const menu = readFileSync(join(RAIZ, "src/components/ui/menu.tsx"), "utf8");
  assert.match(menu, /side = "inline-end", align = "start", sideOffset = 4, alignOffset = -6, \.\.\.props/);
  assert.match(menu, /<MenuContent side=\{side\} align=\{align\} sideOffset=\{sideOffset\} alignOffset=\{alignOffset\} \{\.\.\.props\} \/>/);
  assert.match(menu, /<CaretRightIcon aria-hidden className="ms-auto rtl:rotate-180" \/>/);
  // Abierto, el disparador se ve como resaltado: fondo, texto, y también el icono y el caret.
  for (const clase of ["bg-accent\\/70", "text-accent-foreground", "\\[&_svg\\]:text-accent-foreground"]) assert.match(menu, new RegExp(`[" ]data-popup-open:${clase}[" ]`), clase);
});
