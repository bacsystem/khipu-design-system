import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// CLAUDE.md is the agent team's context (read by Claude Code, and by Gemini CLI / Antigravity through GEMINI.md).
// Antigravity truncates the expanded context at 24 000 B, so the expanded GEMINI.md must stay at or below 22 000 B.
const leer = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), "utf8");
const claude = leer("CLAUDE.md");
const gemini = leer("GEMINI.md");
const bytes = (s) => Buffer.byteLength(s, "utf8");

test("GEMINI.md solo importa CLAUDE.md (Gemini CLI y Antigravity)", () => {
  // Cualquier otra línea que empiece con @ sería otro import, y su tamaño no entraría en el presupuesto de abajo.
  const imports = gemini.split("\n").filter((l) => l.trimStart().startsWith("@"));
  assert.deepEqual(imports, ["@./CLAUDE.md", "@[CLAUDE.md](./CLAUDE.md)"]);
  // Y ninguno a mitad de línea en la prosa: Gemini CLI también lo expandiría.
  const prosa = gemini.replace("@./CLAUDE.md", "").replace("@[CLAUDE.md](./CLAUDE.md)", "").replace(/`[^`\n]*`/g, "");
  assert.doesNotMatch(prosa, /(^|\s|\()@(\.{1,2}\/|\/)?[\w-]+(\/[\w.-]+)*\.\w+/m);
  assert.doesNotMatch(prosa, /(^|\s|\()@\[/m);
});

test("el contexto expandido no pasa de 22 000 B", () => {
  const expandido = bytes(gemini) + bytes(claude);
  assert.ok(expandido <= 22_000, `GEMINI.md + CLAUDE.md = ${expandido} B`);
});

test("CLAUDE.md no tiene imports accidentales de Gemini ni includes de Antigravity", () => {
  // Fuera de bloques y spans de código, una @ seguida de ruta o de un enlace Markdown se expandiría.
  const sinCodigo = claude.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  assert.doesNotMatch(sinCodigo, /(^|\s)@\[/m, "include de Antigravity");
  // Un import de Gemini es una @ seguida de una ruta a un archivo (con o sin carpeta): @AGENTS.md, @./x.md, @docs/a.md.
  assert.doesNotMatch(sinCodigo, /(^|\s)@(\.{1,2}\/|\/)?[\w-]+(\/[\w.-]+)*\.\w+/m, "import de Gemini CLI");
});

test("next.config desactiva agentRules para que next dev no reescriba CLAUDE.md", () => {
  const sinComentarios = leer("next.config.ts").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  assert.match(sinComentarios, /agentRules:\s*false/);
});
