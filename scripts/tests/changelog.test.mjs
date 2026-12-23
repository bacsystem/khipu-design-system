import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { contarVinetas, ensamblar, insertarSeccion, necesitaFragmento, parsearFragmento, revisarSeccionDeRelease, soloCambiaVersion, validarChangelog } from "../changelog.mjs";

const raiz = new URL("../../", import.meta.url).pathname;

test("parsearFragmento: secciones por tipo, viñetas intactas (también con varias líneas)", () => {
  const r = parsearFragmento("### Added\n- uno\n  continúa\n- dos\n\n### Fixed\n- tres\n", "x.md");
  assert.deepEqual(r, { Added: "- uno\n  continúa\n- dos", Fixed: "- tres" });
});

test("parsearFragmento: rechaza tipo desconocido, texto suelto, sección vacía o repetida y fragmento sin secciones", () => {
  assert.throws(() => parsearFragmento("### Cambios\n- a\n", "x.md"), /x\.md.*no válido/);
  assert.throws(() => parsearFragmento("hola\n### Added\n- a\n", "x.md"), /antes del primer/);
  assert.throws(() => parsearFragmento("### Added\n\n### Fixed\n- a\n", "x.md"), /"### Added" está vacía/);
  assert.throws(() => parsearFragmento("### Added\n- a\n### Added\n- b\n", "x.md"), /repetida/);
  assert.throws(() => parsearFragmento("", "x.md"), /ninguna sección/);
  assert.throws(() => parsearFragmento("## Added\n- a\n", "x.md"), /no válido/);
});

test("parsearFragmento: un `### ` dentro de un bloque de código no es encabezado", () => {
  const r = parsearFragmento("### Added\n- ejemplo\n```md\n### Cualquier cosa\n```\n", "x.md");
  assert.match(r.Added, /### Cualquier cosa/);
});

test("ensamblar: orden canónico de tipos y orden alfabético de fragmentos, sin importar el orden de entrada", () => {
  const frags = [
    { nombre: "b.md", texto: "### Fixed\n- b-fix\n### Added\n- b-add\n" },
    { nombre: "a.md", texto: "### Added\n- a-add\n### Security\n- a-sec\n" },
  ];
  const esperado = "### Added\n- a-add\n- b-add\n\n### Fixed\n- b-fix\n\n### Security\n- a-sec";
  assert.equal(ensamblar(frags), esperado);
  assert.equal(ensamblar([...frags].reverse()), esperado);
});

test("insertarSeccion: va antes de la primera versión, con fecha, y respeta el resto", () => {
  const cl = "# Changelog\n\nIntro.\n\n## [0.9.0] - 2026-11-17\n\n### Added\n- viejo\n";
  const r = insertarSeccion(cl, "0.10.0", "2026-12-01", "### Added\n- nuevo");
  assert.equal(r, "# Changelog\n\nIntro.\n\n## [0.10.0] - 2026-12-01\n\n### Added\n- nuevo\n\n## [0.9.0] - 2026-11-17\n\n### Added\n- viejo\n");
});

test("insertarSeccion: rechaza versión repetida, versión y fecha mal formadas", () => {
  const cl = "# C\n\n## [0.9.0] - 2026-11-17\n\n### Added\n- a\n";
  assert.throws(() => insertarSeccion(cl, "0.9.0", "2026-12-01", "x"), /ya tiene/);
  assert.throws(() => insertarSeccion(cl, "0.10", "2026-12-01", "x"), /X\.Y\.Z/);
  assert.throws(() => insertarSeccion(cl, "0.10.0", "1/12/2026", "x"), /YYYY-MM-DD/);
});

test("validarChangelog: no admite [Unreleased]", () => {
  assert.throws(() => validarChangelog("# C\n\n## [Unreleased]\n\n### Added\n- a\n"), /Unreleased/);
  validarChangelog("# C\n\n## [0.9.0] - 2026-11-17\n");
});

test("necesitaFragmento: src/ sin fragmento falla; con fragmento nuevo, con opt-out o sin src/ pasa", () => {
  assert.equal(necesitaFragmento(["M\tsrc/components/ui/button.tsx"]).ok, false);
  assert.equal(necesitaFragmento(["M\tsrc/lib/estilos.ts", "A\tchangelog.d/mi-cambio.md"]).ok, true);
  assert.equal(necesitaFragmento(["M\tsrc/lib/estilos.ts"], { sinChangelog: true }).ok, true);
  assert.equal(necesitaFragmento(["M\tREADME.md", "M\tscripts/x.mjs"]).ok, true);
  assert.equal(necesitaFragmento(["M\tsrc/a.ts", "M\tchangelog.d/existente.md"]).ok, false, "editar un fragmento ajeno no cuenta como añadir");
  assert.equal(necesitaFragmento(["M\tsrc/a.ts", "A\tchangelog.d/README.md"]).ok, false, "el README no es un fragmento");
  assert.equal(necesitaFragmento(["D\tsrc/components/ui/kbd.tsx"]).ok, false, "borrar un componente público pide nota");
  assert.equal(necesitaFragmento(["M\tcli/verificar.mjs"]).ok, false, "la CLI viaja en el paquete");
  assert.equal(necesitaFragmento(["M\tpackage.json"]).ok, false, "exports/dependencias de package.json");
  assert.equal(necesitaFragmento(["M\tpackage.json", "M\tpackage-lock.json"], { packageSoloVersion: true }).ok, true, "el PR de release solo sube la versión");
  assert.equal(necesitaFragmento(["M\tpackage.json", "M\tsrc/a.ts"], { packageSoloVersion: true }).ok, false);
  assert.equal(necesitaFragmento(["R100\tsrc/a.ts\tdocs/a.ts"]).ok, false, "mover algo fuera de src/ también quita un módulo");
  assert.equal(necesitaFragmento(["R100\tsrc/a.ts\tsrc/b.ts"]).ok, false);
});

test("soloCambiaVersion: ignora `version` y nada más", () => {
  const base = '{"name":"k","version":"0.9.0","exports":{"./a":"x"}}';
  assert.equal(soloCambiaVersion(base, '{"name":"k","version":"0.10.0","exports":{"./a":"x"}}'), true);
  assert.equal(soloCambiaVersion(base, '{"name":"k","version":"0.9.0","exports":{}}'), false);
  assert.equal(soloCambiaVersion(base, '{"name":"k","version":"0.10.0","exports":{"./a":"x"},"scripts":{}}'), false);
});

test("release de extremo a extremo en un repo temporal: arma la sección, borra los fragmentos y deja README", () => {
  const dir = mkdtempSync(join(tmpdir(), "khipu-cl-"));
  try {
    mkdirSync(join(dir, "scripts"));
    mkdirSync(join(dir, "changelog.d"));
    cpSync(join(raiz, "scripts/changelog.mjs"), join(dir, "scripts/changelog.mjs"));
    writeFileSync(join(dir, "package.json"), '{"version":"0.10.0"}');
    writeFileSync(join(dir, "CHANGELOG.md"), "# Changelog\n\n## [0.9.0] - 2026-11-17\n\n### Added\n- viejo\n");
    writeFileSync(join(dir, "changelog.d/README.md"), "# no es un fragmento\n");
    writeFileSync(join(dir, "changelog.d/b.md"), "### Fixed\n- arreglo\n");
    writeFileSync(join(dir, "changelog.d/a.md"), "### Added\n- novedad\n");
    const correr = (...args) => execFileSync("node", [join(dir, "scripts/changelog.mjs"), ...args], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    assert.throws(() => correr("release", "0.11.0"), /no coincide con package\.json/);
    correr("release", "--date", "2026-12-01");
    assert.equal(
      readFileSync(join(dir, "CHANGELOG.md"), "utf8"),
      "# Changelog\n\n## [0.10.0] - 2026-12-01\n\n### Added\n- novedad\n\n### Fixed\n- arreglo\n\n## [0.9.0] - 2026-11-17\n\n### Added\n- viejo\n",
    );
    assert.ok(!existsSync(join(dir, "changelog.d/a.md")) && !existsSync(join(dir, "changelog.d/b.md")));
    assert.ok(existsSync(join(dir, "changelog.d/README.md")));
    assert.throws(() => correr("release"), /nada que publicar/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("el release plan y changelog-section.sh aceptan lo que produce release (la sección sale como notas)", () => {
  const dir = mkdtempSync(join(tmpdir(), "khipu-cl-"));
  try {
    const cl = insertarSeccion("# C\n\n## [0.9.0] - 2026-11-17\n\n### Added\n- viejo\n", "0.10.0", "2026-12-01", ensamblar([{ nombre: "a.md", texto: "### Added\n- novedad\n" }]));
    writeFileSync(join(dir, "CHANGELOG.md"), cl);
    const notas = execFileSync(join(raiz, ".github/scripts/changelog-section.sh"), ["0.10.0", join(dir, "CHANGELOG.md")], { encoding: "utf8" });
    assert.equal(notas, "### Added\n- novedad\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("release-plan.sh: con fragmentos sobrantes falla antes de crear nada; README.md no cuenta", () => {
  const dir = mkdtempSync(join(tmpdir(), "khipu-cl-"));
  try {
    mkdirSync(join(dir, ".github/scripts"), { recursive: true });
    mkdirSync(join(dir, "changelog.d"));
    for (const n of ["release-plan.sh", "changelog-section.sh"]) cpSync(join(raiz, ".github/scripts", n), join(dir, ".github/scripts", n));
    writeFileSync(join(dir, "package.json"), '{"version":"7.7.7"}');
    writeFileSync(join(dir, "CHANGELOG.md"), "# C\n\n## [7.7.7] - 2026-12-01\n\n### Added\n- a\n");
    writeFileSync(join(dir, "changelog.d/README.md"), "# no es un fragmento\n");
    // "remoto" sin tags: un repo vacío como origin
    const remoto = join(dir, "remoto.git");
    execFileSync("git", ["init", "-q", "--bare", remoto]);
    const salida = join(dir, "salida.txt");
    const plan = () => spawnSync("bash", [join(dir, ".github/scripts/release-plan.sh")], { cwd: dir, encoding: "utf8", env: { ...process.env, REMOTE: remoto, GITHUB_OUTPUT: salida, GITHUB_REPOSITORY: "o/r" } });
    execFileSync("git", ["init", "-q"], { cwd: dir });
    const ok = plan();
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(readFileSync(salida, "utf8"), /needs_release=true/);
    writeFileSync(join(dir, "changelog.d/tarde.md"), "### Added\n- b\n");
    const mal = plan();
    assert.equal(mal.status, 1);
    assert.match(mal.stderr, /still has fragments \(changelog\.d\/tarde\.md/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("el repo no tiene [Unreleased] y sus fragmentos son válidos", () => {
  validarChangelog(readFileSync(join(raiz, "CHANGELOG.md"), "utf8"));
});

test("contarVinetas: solo las de primer nivel y fuera de bloques de código", () => {
  assert.equal(contarVinetas("### Added\n- uno\n  - anidada\n- dos\n```md\n- no cuenta\n```\n"), 2);
});

test("revisarSeccionDeRelease: falla si falta una viñeta, aunque sobren en otra versión (#201)", () => {
  const textos = ["### Added\n- a\n- b\n", "### Fixed\n- c\n"];
  const seccion = (...v) => `# C\n\n## [0.2.0] - 2026-01-02\n\n${v.join("\n")}\n\n## [0.1.0] - 2026-01-01\n\n- vieja\n- otra\n`;
  assert.equal(revisarSeccionDeRelease(seccion("- a", "- b", "- c"), "0.2.0", textos).ok, true);
  assert.equal(revisarSeccionDeRelease(seccion("- a retocada", "- b", "- c", "- nota a mano"), "0.2.0", textos).ok, true);
  assert.match(revisarSeccionDeRelease(seccion("- a", "- c"), "0.2.0", textos).motivo, /tiene 2 viñeta\(s\).*suman 3/);
  assert.match(revisarSeccionDeRelease(seccion("- a"), "0.3.0", textos).motivo, /no tiene la sección/);
});

test("pr-check en un repo real: el release completo pasa, sin una viñeta falla y un PR sin versión nueva no se mira (#201)", () => {
  const dir = mkdtempSync(join(tmpdir(), "khipu-cl-"));
  try {
    const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" });
    const escribir = (ruta, texto) => writeFileSync(join(dir, ruta), texto);
    const commit = () => { git("add", "-A"); git("commit", "-q", "-m", "c"); return git("rev-parse", "HEAD").trim(); };
    const prCheck = (base) => spawnSync("node", [join(dir, "scripts/changelog.mjs"), "pr-check", "--base", base], { cwd: dir, encoding: "utf8" });
    mkdirSync(join(dir, "scripts"));
    mkdirSync(join(dir, "changelog.d"));
    cpSync(join(raiz, "scripts/changelog.mjs"), join(dir, "scripts/changelog.mjs"));
    escribir("package.json", '{"version":"0.1.0"}');
    escribir("CHANGELOG.md", "# C\n\n## [0.1.0] - 2026-01-01\n\n- vieja\n");
    escribir("changelog.d/README.md", "- no es un fragmento\n");
    escribir("changelog.d/a.md", "### Added\n- uno\n- dos\n");
    git("init", "-q");
    const base = commit();

    rmSync(join(dir, "changelog.d/a.md"));
    const sinVersion = commit();
    assert.equal(prCheck(base).status, 0, "sin cambio de versión no es un release");

    escribir("package.json", '{"version":"0.2.0"}');
    assert.equal(commit() && prCheck(sinVersion).status, 0, "sube la versión sin borrar fragmentos: no hay sección que exigir");

    // El release además trae un fragmento nuevo casi igual al borrado (sin --no-renames git lo daría por renombrado y no
    // contaría) y borra el README, que tiene una viñeta y no es un fragmento.
    escribir("changelog.d/b.md", "### Added\n- uno\n- dos\n- tres\n");
    rmSync(join(dir, "changelog.d/README.md"));
    escribir("CHANGELOG.md", "# C\n\n## [0.2.0] - 2026-01-02\n\n### Added\n- uno\n- dos\n\n## [0.1.0] - 2026-01-01\n\n- vieja\n");
    commit();
    assert.equal(prCheck(base).status, 0, prCheck(base).stderr);
    assert.equal(prCheck(sinVersion).status, 0, "sin fragmentos borrados no hay nada que contar");

    escribir("CHANGELOG.md", "# C\n\n## [0.2.0] - 2026-01-02\n\n### Added\n- uno\n\n## [0.1.0] - 2026-01-01\n\n- vieja\n");
    commit();
    const falta = prCheck(base);
    assert.equal(falta.status, 1);
    assert.match(falta.stderr, /falta alguna/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
