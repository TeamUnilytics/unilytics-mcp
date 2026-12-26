// UNI-2148: one source for the plugin's shared fields, a check that fails when any AI's manifest drifts from it, and
// one command that bumps every version. Each test runs the real scripts on a copy of the files in a temp folder.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SOURCE, VERSIONED, ZIP_LINK_DOCS } from "../scripts/plugin-manifests.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CHECK = join(ROOT, "scripts", "check-plugin-manifests.mjs");
const BUMP = join(ROOT, "scripts", "bump-plugin.mjs");

function copy(t) {
  const dir = mkdtempSync(join(tmpdir(), "unilytics-plugin-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const path of ["plugins", ".claude-plugin", ".agents", ".cursor-plugin", ...ZIP_LINK_DOCS]) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    cpSync(join(ROOT, path), join(dir, path), { recursive: true });
  }
  return dir;
}
const run = (script, ...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
const json = (dir, file) => JSON.parse(readFileSync(join(dir, file), "utf8"));
function edit(dir, file, change) {
  const data = json(dir, file);
  change(data);
  writeFileSync(join(dir, file), JSON.stringify(data, null, 2));
}

test("the committed manifests agree with the source", (t) => {
  const r = run(CHECK, "--root", copy(t));
  assert.equal(r.status, 0, r.stderr);
});

for (const file of VERSIONED.slice(1)) {
  test(`a version edited by hand in ${file} fails the check`, (t) => {
    const dir = copy(t);
    edit(dir, file, (m) => (m.version = "9.9.9"));
    const r = run(CHECK, "--root", dir);
    assert.equal(r.status, 1);
    assert.match(r.stderr, new RegExp(`${file.replaceAll(".", "\\.")}: version is "9\\.9\\.9"`));
  });
}

test("a description that drifts from the source fails, Claude's included", (t) => {
  const dir = copy(t);
  edit(dir, "plugins/unilytics/gemini-extension.json", (m) => (m.description += " Now with more."));
  edit(dir, "plugins/unilytics/.claude-plugin/plugin.json", (m) => (m.description = m.description.replace("Claude", "your AI")));
  const r = run(CHECK, "--root", dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /gemini-extension\.json: description/);
  assert.match(r.stderr, /\.claude-plugin\/plugin\.json: description/);
});

test("an MCP config with a key header or another URL fails", (t) => {
  const dir = copy(t);
  edit(dir, "plugins/unilytics/mcp.json", (m) => (m.mcpServers.unilytics.headers = { "x-api-key": "ulk_live_x" }));
  edit(dir, "plugins/unilytics/gemini-extension.json", (m) => (m.mcpServers.unilytics.httpUrl = "https://example.com/mcp"));
  const r = run(CHECK, "--root", dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /mcp\.json: looks like it holds a key/);
  assert.match(r.stderr, /gemini-extension\.json: mcpServers/);
});

test("Claude's policy link drifting from the source's fails", (t) => {
  const dir = copy(t);
  edit(dir, "plugins/unilytics/.claude-plugin/plugin.json", (m) => (m.privacyPolicyUrl = "https://unilytics.ai/old-privacy/"));
  const r = run(CHECK, "--root", dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /\.claude-plugin\/plugin\.json: privacyPolicyUrl/);
});

test("the secret scan catches a key but lets OAuth endpoint names through", (t) => {
  const dir = copy(t);
  edit(dir, SOURCE, (m) => {
    m.extensions["com.openai"].auth = {
      type: "oauth",
      authorizationUrl: "https://mcp.unilytics.ai/oauth/authorize",
      tokenUrl: "https://mcp.unilytics.ai/oauth/token",
      client: { mode: "dcr" },
    };
  });
  assert.equal(run(CHECK, "--root", dir).status, 0, "authorizationUrl and tokenUrl are endpoints, not secrets");
  edit(dir, SOURCE, (m) => (m.extensions["com.openai"].interface.longDescription += " ulk_live_abc123"));
  const r = run(CHECK, "--root", dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /plugin\.json: looks like it holds a key/);
});

test("a source that breaks the Agent Plugins schema fails", (t) => {
  const dir = copy(t);
  edit(dir, SOURCE, (m) => (m.displayName = "Unilytics"));
  const r = run(CHECK, "--root", dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Agent Plugins plugin schema: \/ must NOT have additional properties/);
});

test("one command bumps every version and the zip links, and the check passes", (t) => {
  const dir = copy(t);
  const before = json(dir, SOURCE).version;
  const r = run(BUMP, "minor", "--root", dir);
  assert.equal(r.status, 0, r.stderr);
  const [major, minor] = before.split(".").map(Number);
  const after = `${major}.${minor + 1}.0`;
  for (const file of VERSIONED) assert.equal(json(dir, file).version, after, file);
  for (const doc of ZIP_LINK_DOCS) {
    const text = readFileSync(join(dir, doc), "utf8");
    assert.ok(text.includes(`releases/download/plugin-v${after}/unilytics-plugin.zip`), doc);
    assert.ok(!text.includes(`plugin-v${before}/`), doc);
  }
  assert.match(r.stdout, new RegExp(`${before.replaceAll(".", "\\.")} → ${after.replaceAll(".", "\\.")}`));
});

test("the bump refuses a lower version, and a missing doc link, without changing any file", (t) => {
  const dir = copy(t);
  const snapshot = () => [...VERSIONED, ...ZIP_LINK_DOCS].map((f) => readFileSync(join(dir, f), "utf8"));
  const before = snapshot();
  const lower = run(BUMP, "0.0.1", "--root", dir);
  assert.equal(lower.status, 1);
  assert.match(lower.stderr, /not higher than/);
  const guide = join(dir, ZIP_LINK_DOCS[1]);
  writeFileSync(guide, readFileSync(guide, "utf8").replaceAll("releases/download/plugin-v", "releases/download/elsewhere-v"));
  const noLink = run(BUMP, "patch", "--root", dir);
  assert.equal(noLink.status, 1);
  assert.match(noLink.stderr, /nothing was changed/);
  const after = snapshot();
  for (let i = 0; i < VERSIONED.length; i++) assert.equal(after[i], before[i], VERSIONED[i]);
});

test("the bump refuses when the manifests already disagree", (t) => {
  const dir = copy(t);
  edit(dir, "plugins/unilytics/gemini-extension.json", (m) => (m.version = "9.9.9"));
  const r = run(BUMP, "patch", "--root", dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /don't agree on the version/);
  assert.equal(json(dir, SOURCE).version, json(join(ROOT), SOURCE).version);
});
