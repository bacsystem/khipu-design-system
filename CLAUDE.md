# CLAUDE.md

Guidance for coding agents in this repository: Claude Code reads it directly; Gemini CLI and Antigravity through the root `GEMINI.md` (see «Agent context files»).

## What this is

`khipu-design-system` (repo `bacsystem/khipu-design-system`, public, MIT) is the shared design system for **many projects**, not only khipu: tokens, components and patterns for Next.js 15.5+/16 apps with React 19, Tailwind v4, `@base-ui/react`, Phosphor icons and Motion. It was born in the khipu portal (electronic invoicing for Peru), but it is generic: any client can use it for any kind of project, of any domain or country. Some of that origin is still there and is being removed: the demo app and the docs site still carry invoicing data (the docs redesign, `docs/cys/specs/2027-01-02-presentacion-docs-design.md`, replaces it with neutral data), and a few defaults in `src/` (currency, time zone, locale, the default design, some samples and JSDoc) are tracked in #355, to be made neutral through deprecation, never by breaking consumers.

**Goal (milestone «v1.0 — catálogo completo»):** a catalog as complete as Angular Material or Bootstrap, so every project adopts it instead of writing its own components. The gap analysis of 2026-12-12 is in issues #112–#133 (labels `prioridad: alta|media|baja`).

**Users:** developers of every app that consumes it, of any client and domain (khipu's portal and backoffice are just two of them), never end users directly.

**Because many projects depend on it:**
- **Domain-agnostic components.** No business rule of one product (SUNAT, invoicing, a specific API) inside a component: domain words live in props, defaults that can be overridden, or the demo data in `src/app/(docs)/componentes` and `src/app/ejemplos`. A component that only makes sense for one product belongs in that product.
- **Stability first.** Every change is judged by its effect on all consumers. Prefer additive changes (a new optional prop) over breaking ones; when one is unavoidable, deprecate first (keep the old prop working, mark it `@deprecated` in its JSDoc and in the changelog) and remove it in a later minor.
- **Theming, not forking.** A project adapts the look through tokens, palettes and `AparienciaProvider` (as the portal does in `docs/adopcion-en-el-portal.md`), never by copying and editing components; if a project needs a variant, it is added here for everyone. Three ways to consume it (README): the CLI (`npx github:bacsystem/khipu-design-system add <componente>`, copies the source like shadcn), the npm package installed from a git tag (`dist/` built by `prepare`), or copying `src/components` + `src/lib` by hand. A change is only done when it works for all three.

Code identifiers, props, docs, issues and UI text are in **Spanish** (`Entrada`, `onCambio`, `etiquetaCerrar`); commit messages and PR titles/bodies are in **English** (Conventional Commits).

This repo uses Next.js 16, which may differ from your training data: read the matching guide in `node_modules/next/dist/docs/` before writing Next-specific code. (`agentRules: false` in `next.config.ts` stops `next dev` from inserting its managed block into this file whenever it runs under a coding agent.)

## Commands

```bash
npm ci                    # also runs `prepare`: builds dist/ and registry/registry.json
npm run dev               # demo app at http://localhost:3000 (documentation site); success: 200 on /
npm run lint              # eslint + check:alturas + check:tipografia + check:contraste; success: 0 errors
npm run typecheck         # tsc --noEmit; success: exit 0
npm test                  # node --test scripts/tests/*.test.mjs; success: «ℹ fail 0»
npm run verify:paquete    # builds the package and checks its exports/peers; success: exit 0
npm run build             # next build of the demo app; success: «✓ Compiled successfully» and exit 0
npm run verify:next15     # installs next 15.5 without saving, re-runs verify:paquete + tests (slow; CI runs it); success: exit 0
npm run docs:check        # generated component lists in README/design-system.md are up to date (acts only on a release); success: exit 0
npm run changelog:check   # fragments in changelog.d/ are valid; success: exit 0
```

The full pre-PR set (what CI runs) is in `CONTRIBUTING.md`: `npm ci && npm run lint && npm run typecheck && npm test && npm run verify:paquete && npm run build`. `lint` reports 12 known warnings today (#58, #110): no new ones.

Tests are plain `node --test` with no DOM: pure logic in `src/lib` and render-to-string of TSX via `scripts/tests/cargar-tsx.mjs`. There is no jsdom or Playwright yet (#69); do not add one inside an unrelated PR. A new test must fail if what it tests breaks: mutate the logic by hand and see it go red (CONTRIBUTING).

## Architecture

```
src/styles/{tokens,theme}.css   colors, radii, heights (h-control = 32 px), palettes, dark tones: the only source of color
src/lib/                        pure logic and class recipes (estilos.ts: CAMPO, BOTON_*, FOCO…); no React state
src/components/
  ui/            primitives over base-ui (button, dialog, menu, select, table…)
  formularios/   Campo + controls (Entrada*, Combobox, Calendario, Casilla…)
  datos/         TablaDatos, TablaListado, gráficos, KPI, timeline
  feedback/      toast, alerta, banner, skeleton, progreso, spinner, tooltip
  navegacion/    tabs, pasos, acordeón, paleta ⌘K, panel lateral, menú de acciones
  patrones/      compositions (PillEstado, PieTabla, CabeceraPagina, TarjetaDestacada…)
  nav/           app shell (Shell, Sidebar, Rail, TopBar, BarraInferior): depends on next/link + next-themes
src/app/                        the demo app: (docs)/ has one page per component, _docs/ its catalog and templates, ejemplos/ a full app
cli/                            khipu-ds CLI (add, list, verificar) — reads registry/registry.json
scripts/                        build, registry, inventory, changelog, the check:* guards and their tests
```

Rules that the guards enforce (a PR that breaks one fails `npm run lint` or `npm test`):

- **Color only through tokens**, never hex or Tailwind palette classes in components; contrast pairs validated by `check:contraste`.
- **One control height:** every interactive control is `h-control`/`size-control` (`check:alturas`). Typography scale via `check:tipografia`.
- **No barrel:** each component is its own export subpath (`khipu-design-system/formularios/campo`). A new folder under `src/components/` needs its subpath in `package.json` `exports`.
- **Client/server:** files with hooks or events start with `"use client"` (preserved in `dist/`). The components that call `usePathname` (today `SidebarNav`, `TopBar`, `MobileNav`, `BarraInferior` and `navegacion/tabs-ruta`): with `cacheComponents` they go inside `<Suspense>`. `nav/*` also uses `next/link` and `next-themes`; `navegacion/paleta` uses `useRouter`.
- **Peers:** `@base-ui/react` and `next-themes` are peerDependencies (a second copy breaks their contexts); `lucide-react` is not used.
- **Texts are props:** every user-visible string has a Spanish default and a prop to override it (`etiqueta*`, `texto*`, `textos`); see #44.
- **«Próximamente»:** what does not exist yet is shown disabled with `title="…: próximamente"`, never hidden or faked.
- Design rules and the reasoning behind them: `docs/design-system.md` (the spec; read the section of the component you touch). Adoption in the portal: `docs/adopcion-en-el-portal.md`.

**Breaking changes** (renamed prop, changed default, moved file) go under `### Changed` in the changelog fragment, starting with **bold**, and ship a codemod in `scripts/codemod-*.mjs` when the change is mechanical. Consumers re-copy with the CLI, so say which files to re-copy.

**Adding a component** touches: the file in its folder; tests in `scripts/tests/`; its page in `src/app/(docs)/componentes/<slug>/` (if `src/app/_docs/catalogo.ts` already lists it, its entry activates by itself; otherwise add its row to its group); its prose in `docs/design-system.md` (own section, never the generated lists between `<!-- generado:componentes -->` markers); a fragment `changelog.d/<slug>.md` (the branch name with `/` turned into `-`: a file in a subfolder is not counted and CI fails); `exports` only for a new folder. `registry/registry.json` and the README/§19 lists are generated, never edited by hand.

**Critical flows** (do not touch without understanding them):
- **The package build:** `prepare` → `scripts/build-paquete.mjs` compiles `src/` to `dist/` keeping every `"use client"`, and `dist/styles.css` carries the `@source` lines that make the *consumer's* Tailwind generate the components' classes. A class built by string concatenation is invisible to that scan.
- **The registry:** `scripts/build-registry.mjs` walks `src/components/**` and `src/lib/*.ts` and resolves imports; the CLI copies a component plus everything it imports. An import outside those folders breaks `add`.
- **Appearance without flicker:** `ScriptDiseno` runs in `<head>` before hydration and reads the same `localStorage` keys as `AparienciaProvider` (`apariencia-opciones.ts`, `disenos.ts`). Renaming a key or a value resets the saved palette, tone and font in every app.

**Not applicable here:** database migrations, secret rotation (there are no secrets), load targets. **ADRs:** `docs/adr/NNNN-titulo.md`, versioned (the repo is public: no private product content). **Stacks:** not used; work that spans several PRs is split into issues merged in dependency order, each branch cut from an up-to-date `main`. **Project memory:** none; the status lives in GitHub (issues, PRs, the milestone).

**Load and deployment:** not applicable. This is a library plus a static demo app; there is no server, no replicas and no load target. Performance means bundle size (no new runtime dependency without the architect's sign-off) and render cost (no layout thrash, `motion-safe` for animation).

## Branches, PRs and releases

- **`main`** is the only long-lived branch and the default. GitHub enforces on it: 1 approving review, no force-push, no deletion. It does **not** enforce status checks, the merge method or the rules for admins (`enforce_admins` is off, and the owner can merge without a review), so the rules below are the team's, and every agent follows them. There is no `develop`: `git-flow` detects that and uses `main` as the PR base.
- Work branches `type/description` (`feat/entrada-hora`, `fix/entrada-monto-negativo`), one issue per PR. Merge method: **«Create a merge commit»** (the repo also allows squash and rebase, and some past PRs used them; from now on, merge commits only). GitHub deletes the head branch on merge.
- `Closes #N` only when every acceptance criterion is met (PRs target the default branch, so it closes on merge); `Refs #N` otherwise.
- **Changelog:** a PR that changes `src/`, `cli/` or `package.json` adds `changelog.d/<slug>.md` (`changelog.yml` fails otherwise), or carries the label `sin-changelog` when nothing changes for a consumer (demo app, tests, internal refactor). Never edit `CHANGELOG.md` or `version` in a feature PR: in `git-flow`'s doc step, skip only the `CHANGELOG.md` and `version` updates (its `## [Unreleased]` block would break `changelog:check`); the README update still applies when the change touches documented behavior.
- **Releases** are a separate short PR `release/X.Y.Z` (CONTRIBUTING «Publicar una versión»). On merge, `release.yml` re-runs CI and **creates the tag `vX.Y.Z` and the GitHub release by itself**: never tag by hand (skip `git-flow`'s tag step). **Version, from the fragments being released** (as in 0.11–0.13; this overrides `git-flow`'s 0.x rule): any `### Added` or any breaking `### Changed` → minor; only `### Fixed` and non-breaking `### Changed` → patch. From 1.0, plain SemVer (breaking → major).
- **CI runs on every PR** (`ci.yml`, including `verify:next15`, plus `changelog.yml`); the repo is public, so minutes are not a constraint. No check is required by GitHub, so the rule is the team's: never ask for a merge, or merge, with a red or pending check.

### Every PR goes through `/pr-review`

**Rule: right after a PR is opened, run `/pr-review <number>` on it**, with no exceptions: code, docs, config, a one-line change or a PR you opened yourself. Do not tell the user a PR is ready, or ask them to merge it, before that review is clean.

- Fix every finding (MENOR included) in the same branch, right away and without asking for permission, and review again until the verdict is APROBADO with no findings. Out-of-scope follow-ups go in a new issue.
- With the agent team, the tech-lead runs `/pr-review <number> --comment` and publishes every report (review and re-review) as a PR comment (this rule is the owner's standing consent); the developer fixes and asks for the re-review; the tech-lead never fixes nor re-reviews on its own initiative.
- Report the findings, how each was fixed and the final verdict, and list the PRs ready to merge (number and link), in merge order.
- If the `/pr-review` skill is not available in the session, stop and say so; do not replace it with a manual review.

## Equipo de agentes

The team uses the global agents from `bacsystem/skills` (tech-lead, architect, po, qa, devops, and `nextjs-dev` as `frontend-dev`, `frontend-dev-2`, `frontend-dev-3`); there are no project agents in `.claude/agents/` on purpose (one with the same name would replace the global entirely). This section is what those agents read for this repo; if it contradicts an agent, this section wins. Start the session with `claude --agent tech-lead`. `java-dev` and `go-dev` have no work here.

**Roles**

- **tech-lead:** splits each issue into tasks, assigns them without overlaps, runs `/pr-review`, keeps `main` moving and asks the user for every merge and release.
- **architect:** before a task touches a shared API (`lib/estilos.ts` recipes, tokens, `Campo`'s contract, base-ui wrappers in `ui/`), a new runtime dependency, or a breaking change; writes the props contract in the issue.
- **po:** writes and refines issues; resolves `necesita-decision` with the user before anyone implements; accepts deliveries against the criteria.
- **qa:** runs the full pre-PR set, checks the criteria, the component's page at 360 px and 1280 px in light and dark, keyboard and screen-reader names.
- **devops:** `.github/workflows/`, `scripts/build-*.mjs`, `scripts/verificar-paquete.mjs`, `package.json` scripts/exports/deps, the release PR.

**File ownership** (two instances never share a folder at the same time; the tech-lead reassigns per batch and records it in the issue):

| Owner | Files |
|---|---|
| `frontend-dev` | `src/components/formularios/`, `src/lib/{decimal,calendario,formato}.ts` |
| `frontend-dev-2` | `src/components/{datos,ui}/`, `src/lib/{ordenar,paginacion,columnas-visibles,escala-grafico,exportar}.ts` |
| `frontend-dev-3` | `src/components/{navegacion,nav,feedback,patrones}/`, `src/lib/{navegacion,rail,cola-toast,movimiento,iconos}.ts` |
| architect (approval) + tech-lead | `src/styles/`, `src/lib/{estilos,utils}.ts`, `docs/design-system.md` §1–§18, the root files of `src/components/` (`providers`, `apariencia`, `apariencia-opciones`, `diseno`, `disenos`, `movimiento`, `script-diseno`: theming and providers every app mounts) |
| devops | `.github/`, `scripts/` and their tests, `cli/`, `package.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `tsconfig*.json`, `.nvmrc` |
| tech-lead | `src/app/` (demo app: `layout`, `globals.css`, `(docs)/`, `_docs/`, `ejemplos/`), `docs/adopcion-en-el-portal.md` |
| tech-lead, with the user's approval | `CLAUDE.md`, `GEMINI.md`, `CONTRIBUTING.md`, `README.md` |

Each developer owns the tests of its components in `scripts/tests/`. A developer adds to the demo app only what its component needs, and tells the tech-lead. Shared hot spots a component PR may touch — `src/app/_docs/catalogo.ts` and `docs/design-system.md` §20 — are edited only in the developer's own entry or section; the later PR rebases on `main` after the earlier merges. Adding more developers: another `nextjs-dev` instance with another name and its own row above.

**Process rules**

- No push to `main`, merge, release PR or tag without the user's explicit approval; pushing your own branch and opening its PR is part of the task.
- Every developer working in parallel has its own worktree under `.worktrees/` (gitignored) and its own branch; nobody edits another role's files without telling them.
- An issue labeled `necesita-decision` is not implemented until the po records the user's decision in the issue and removes the label.
- Before opening a PR, each developer walks `docs/checklist-revision.md`: the defect classes earlier reviews found, each with the PR or issue where it appeared. A retro (`docs/retros/`) adds the new ones.
- Evidence in every PR: the full pre-PR set exiting 0 (`ℹ fail 0` visible from `npm test`, never `| tail`), plus screenshots or a short description of the component's page at 360 px and 1280 px for visual changes. The reviewer reruns the suites.
- Issues (po): Spanish, in the format of #112–#124 (problem, scope, criteria, open decisions, base-ui primitive, size) with labels `prioridad: *`, and the milestone when it belongs to v1.0.
- Communication: announce start, finish, blockers and any change that affects another member (a recipe in `estilos.ts`, a token, a prop rename), directly to that member.

**Secrets.** The repo holds none: CI uses only `GITHUB_TOKEN`. Never commit `.env*`, `*.pem`, npm tokens or credentials of the consuming apps.

**Publication.** The repo is public. Issues, PRs, fixtures and the demo app carry no customer data, no real RUC/DNI of real companies or people, no real certificates, and nothing from the khipu product's private docs (pricing, business plan, audits, internal strategy). Use invented, domain-neutral data (`ACME S.A.`, `Proyecto Aurora`, `ana@example.com`); never a real tax ID.

## Status docs

Docs that assert a status, checked with the `docs-sync` skill after every merge and before answering a status question: `README.md`, `CHANGELOG.md`, `docs/design-system.md` («Pendientes»), `docs/adopcion-en-el-portal.md`. The live source wins (GitHub issues, PRs, tags and the milestone «v1.0 — catálogo completo»); link the issue instead of copying its status.

## Agent context files

`CLAUDE.md` is the single source of truth: edit only this file. `GEMINI.md` only imports it. Keep this file small: `scripts/tests/agent-context.test.mjs` fails if it exceeds 22 000 B (Antigravity truncates at 24 000 B). Never write Antigravity's include syntax (an at-sign followed by a Markdown link) in this file, nor a bare at-sign before a path outside backticks (Gemini CLI would import it).
