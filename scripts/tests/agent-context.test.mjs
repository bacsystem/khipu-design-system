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
  const lineas = gemini.trim().split("\n");
  assert.deepEqual(lineas.slice(-2), ["@./CLAUDE.md", "@[CLAUDE.md](./CLAUDE.md)"]);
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
  assert.match(leer("next.config.ts"), /agentRules:\s*false/);
});
