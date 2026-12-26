// Checks the plugin's manifests for every AI against one source (UNI-2148): plugins/unilytics/plugin.json, the open
// Agent Plugins manifest. Fails when a manifest's shared fields (name, version, description, author, links, licence,
// keywords) differ from it, when the source or its mcp.json breaks the Agent Plugins 1.0.0 schemas, when any MCP
// config points anywhere but our connector, or when a manifest holds a key or a header (sign-in is OAuth).
//
//   node scripts/check-plugin-manifests.mjs                 check this checkout
//   node scripts/check-plugin-manifests.mjs --root <dir>    check a copy (the tests use this)
//
// Bump every version together with scripts/bump-plugin.mjs.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import Ajv2020 from "ajv/dist/2020.js";
import {
  AI_WORDS,
  CLAUDE_WORDS,
  PLUGIN_DIR,
  SERVER_URL,
  SOURCE,
} from "./plugin-manifests.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const rootFlag = process.argv.indexOf("--root");
const ROOT = rootFlag > 0 ? resolve(process.argv[rootFlag + 1]) : join(HERE, "..");

const errors = [];
const problem = (file, message) => errors.push(`${file}: ${message}`);

function read(file) {
  const path = join(ROOT, file);
  if (!existsSync(path)) {
    problem(file, "missing");
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    problem(file, `not valid JSON (${e.message})`);
    return undefined;
  }
}

const show = (v) => JSON.stringify(v);
function same(file, field, actual, expected) {
  if (!isDeepStrictEqual(actual, expected)) {
    problem(file, `${field} is ${show(actual)}, but ${SOURCE} says ${show(expected)}`);
  }
}
function onlyKeys(file, label, obj, allowed) {
  const extra = Object.keys(obj ?? {}).filter((k) => !allowed.includes(k));
  if (extra.length) problem(file, `${label} has fields this check doesn't expect: ${extra.join(", ")}`);
}
function fileInPlugin(file, field, path) {
  if (typeof path !== "string" || path.startsWith("/") || path.split("/").includes("..")) {
    problem(file, `${field} must be a relative path inside the plugin, not ${show(path)}`);
  } else if (!existsSync(join(ROOT, PLUGIN_DIR, path))) {
    problem(file, `${field} points at ${path}, which isn't in ${PLUGIN_DIR}`);
  }
}

// --- The source, against the standard's own schemas (vendored, see scripts/schemas/agent-plugins-1.0.0) ---
const ajv = new Ajv2020({ allErrors: true });
const schema = (name) =>
  JSON.parse(readFileSync(join(HERE, "schemas", "agent-plugins-1.0.0", `${name}.schema.json`), "utf8"));
function validate(file, data, name) {
  const check = ajv.compile(schema(name));
  if (data !== undefined && !check(data)) {
    for (const e of check.errors) problem(file, `Agent Plugins ${name} schema: ${e.instancePath || "/"} ${e.message}`);
  }
}

const source = read(SOURCE) ?? {};
validate(SOURCE, source, "plugin");
if (source.name !== "unilytics") problem(SOURCE, `name is ${show(source.name)}, expected "unilytics"`);
if (!/^\d+\.\d+\.\d+$/.test(source.version ?? "")) problem(SOURCE, "version must be X.Y.Z");
const description = source.description ?? "";
if (description.split(AI_WORDS).length !== 2) {
  problem(SOURCE, `description must say "${AI_WORDS}" exactly once (Claude's manifest says "${CLAUDE_WORDS}" there)`);
}

// OpenAI's presentation fields (developers.openai.com/plugins/deploy/submission). Codex reads them from here.
const ui = source.extensions?.["com.openai"]?.interface;
if (!ui) {
  problem(SOURCE, "extensions.com.openai.interface is missing (Codex reads its display fields there)");
} else {
  const limits = { displayName: 30, shortDescription: 30, longDescription: 4000, developerName: 80 };
  for (const [field, max] of Object.entries(limits)) {
    if (typeof ui[field] !== "string" || !ui[field].trim() || ui[field].length > max) {
      problem(SOURCE, `interface.${field} must be 1–${max} characters`);
    }
  }
  if (ui.displayName !== "Unilytics") problem(SOURCE, `interface.displayName is ${show(ui.displayName)}`);
  const prompts = ui.defaultPrompt ?? [];
  if (!Array.isArray(prompts) || prompts.length > 3 || new Set(prompts).size !== prompts.length || prompts.some((p) => p.length > 128)) {
    problem(SOURCE, "interface.defaultPrompt must be at most 3 different prompts of at most 128 characters");
  }
  for (const field of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) {
    if (!/^https:\/\/[^\s#@]+$/.test(ui[field] ?? "") || ui[field].length > 1024) problem(SOURCE, `interface.${field} must be an https URL`);
  }
  for (const field of ["composerIcon", "logo"]) {
    if (!ui[field]?.startsWith("./")) problem(SOURCE, `interface.${field} must start with ./`);
    else fileInPlugin(SOURCE, `interface.${field}`, ui[field].slice(2));
  }
}

// --- The MCP configs: one server, our connector, nothing else (no key, no header: sign-in is OAuth) ---
const mcpFile = `${PLUGIN_DIR}/mcp.json`;
const mcp = read(mcpFile);
validate(mcpFile, mcp, "mcp");
same(mcpFile, "the whole file", mcp, {
  $schema: "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
  mcpServers: { unilytics: { type: "streamable-http", url: SERVER_URL } },
});
const claudeMcpFile = `${PLUGIN_DIR}/.mcp.json`;
same(claudeMcpFile, "the whole file", read(claudeMcpFile), { mcpServers: { unilytics: { type: "http", url: SERVER_URL } } });

// --- Claude: every shared field, and the description with "Claude" for "your AI" ---
const claudeFile = `${PLUGIN_DIR}/.claude-plugin/plugin.json`;
const claude = read(claudeFile) ?? {};
for (const field of ["name", "version", "author", "homepage", "repository", "license", "keywords"]) {
  same(claudeFile, field, claude[field], source[field]);
}
same(claudeFile, "description", claude.description, description.replace(AI_WORDS, CLAUDE_WORDS));
// Claude's link and display fields carry the same values as OpenAI's interface block, under Claude's own names.
if (ui) {
  const pairs = { displayName: "displayName", supportUrl: "supportURL", privacyPolicyUrl: "privacyPolicyURL", termsOfServiceUrl: "termsOfServiceURL" };
  for (const [claudeField, uiField] of Object.entries(pairs)) same(claudeFile, claudeField, claude[claudeField], ui[uiField]);
  same(claudeFile, "icon", claude.icon, ui.logo);
}

// --- Cursor's own format: its author has a name only ---
const cursorFile = `${PLUGIN_DIR}/.cursor-plugin/plugin.json`;
const cursor = read(cursorFile) ?? {};
onlyKeys(cursorFile, "the manifest", cursor, ["name", "version", "description", "author", "homepage", "repository", "license", "keywords", "logo"]);
for (const field of ["name", "version", "description", "homepage", "repository", "license", "keywords"]) {
  same(cursorFile, field, cursor[field], source[field]);
}
same(cursorFile, "author", cursor.author, { name: source.author?.name });
if (cursor.logo !== undefined) fileInPlugin(cursorFile, "logo", cursor.logo);

// --- Gemini CLI: name, version, description, and the connector by httpUrl (Streamable HTTP, OAuth discovered) ---
const geminiFile = `${PLUGIN_DIR}/gemini-extension.json`;
const gemini = read(geminiFile) ?? {};
onlyKeys(geminiFile, "the manifest", gemini, ["name", "version", "description", "mcpServers"]);
for (const field of ["name", "version", "description"]) same(geminiFile, field, gemini[field], source[field]);
same(geminiFile, "mcpServers", gemini.mcpServers, { unilytics: { httpUrl: SERVER_URL } });

// --- The repo's marketplaces list the same folder ---
const pluginPath = `./${PLUGIN_DIR}`;
const entry = (file) => {
  const market = read(file);
  const found = market?.plugins?.filter((p) => p.name === "unilytics") ?? [];
  if (market && found.length !== 1) problem(file, "must list the unilytics plugin exactly once");
  return found[0] ?? {};
};
const claudeMarket = ".claude-plugin/marketplace.json";
same(claudeMarket, "source", entry(claudeMarket).source, pluginPath);
const codexMarket = ".agents/plugins/marketplace.json";
const codexEntry = entry(codexMarket);
same(codexMarket, "source", codexEntry.source, { source: "local", path: pluginPath });
if (!codexEntry.policy?.installation || !codexEntry.policy?.authentication || !codexEntry.category) {
  problem(codexMarket, "each plugin needs policy.installation, policy.authentication and category");
}
const cursorMarket = ".cursor-plugin/marketplace.json";
const cursorEntry = entry(cursorMarket);
same(cursorMarket, "source", cursorEntry.source, pluginPath);
same(cursorMarket, "description", cursorEntry.description, description);

// --- No key, token or header in any manifest ---
const jsonFiles = (dir) =>
  readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(join(ROOT, path)).isDirectory()) return jsonFiles(path);
    return name.endsWith(".json") ? [path] : [];
  });
// Values and field names that only a key or token would bring. Not "authorizationUrl" or "tokenUrl": OpenAI's OAuth
// block for a public submission uses those, and they are endpoints, not secrets.
const SECRET =
  /ulk_(live|test)_|"headers"|"(x-)?api[_-]?key"|"authorization"|client_?secret|"(access|refresh|id)_?token"|"password"|bearer\s+[\w.~+/=-]{8,}|\bsk-[\w-]{16,}|\bgh[pousr]_\w{20,}|-----BEGIN/i;
for (const file of [...jsonFiles(PLUGIN_DIR), claudeMarket, codexMarket, cursorMarket]) {
  if (!existsSync(join(ROOT, file))) continue;
  const text = readFileSync(join(ROOT, file), "utf8");
  if (SECRET.test(text)) problem(file, `looks like it holds a key, token or header (${text.match(SECRET)[0]}); sign-in is OAuth`);
}

if (errors.length) {
  console.error(`check-plugin-manifests: ${errors.length} problem${errors.length === 1 ? "" : "s"}`);
  for (const e of errors) console.error(`  ${e}`);
  console.error("Bump versions with: node scripts/bump-plugin.mjs <patch|minor|major|X.Y.Z>");
  process.exit(1);
}
console.log(`check-plugin-manifests: OK · plugin v${source.version} · ${relative(process.cwd(), ROOT) || "."}`);
