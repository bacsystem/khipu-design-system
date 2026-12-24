// Acordeon y Colapsable animan la altura con `transition` (#162). La regla global de «reducir movimiento» (theme.css) pone además
// `animation-duration` en `[data-open]`, y base-ui avisa al ver las dos cosas en un panel que ya estaba abierto: el panel la anula.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { cargarTsx } from "./cargar-tsx.mjs";

const { Acordeon } = await cargarTsx("components/navegacion/acordeon");
const { Colapsable } = await cargarTsx("components/navegacion/colapsable");

const PANELES = {
  Acordeon: [h(Acordeon, { items: [{ id: "a", titulo: "A", contenido: "x" }], defaultAbiertos: ["a"] }), "--accordion-panel-height"],
  Colapsable: [h(Colapsable, { titulo: "A", defaultAbierto: true }, "x"), "--collapsible-panel-height"],
};

for (const [nombre, [elemento, altura]] of Object.entries(PANELES)) {
  test(`${nombre}: el panel anima la altura con transición y sin duración de animación`, () => {
    const clases = [...renderToStaticMarkup(elemento).matchAll(/class="([^"]*)"/g)].map((m) => m[1].split(" ")).find((c) => c.includes(`h-(${altura})`));
    // Con `!`: la regla global también lleva `!important`; la utilidad le gana porque va en una capa y la regla, fuera de todas.
    assert.ok(clases.includes("[animation-duration:0s]!"), "base-ui volvería a ver una animación además de la transición");
    assert.ok(clases.includes("motion-safe:transition-[height]"), "sin transición el panel dejaría de animarse");
  });
}

test("la regla global de «reducir movimiento» sigue fuera de toda capa: si entrara en una anterior a las utilidades, ganaría ella", () => {
  const tema = readFileSync(fileURLToPath(new URL("../../src/styles/theme.css", import.meta.url)), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const antes = tema.slice(0, tema.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(tema.slice(antes.length), /\[data-open\][\s\S]*animation-duration: 1ms !important/);
  assert.equal(antes.split("{").length, antes.split("}").length, "la regla está dentro de otro bloque");
});

test("Acordeon: el caret del disparador es decorativo (#162)", () => {
  assert.match(renderToStaticMarkup(PANELES.Acordeon[0]), /<button[^>]*>.*<svg[^>]*aria-hidden="true"[^>]*>.*<\/button>/);
});
