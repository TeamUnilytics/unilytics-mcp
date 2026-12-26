// Bumps the plugin's version in every AI's manifest at once, and the Claude zip's download links (UNI-2148):
//
//   node scripts/bump-plugin.mjs patch        1.0.0 → 1.0.1   (also: minor, major)
//   node scripts/bump-plugin.mjs 1.2.0        a set version
//   ... --root <dir>                          bump a copy (the tests use this)
//
// It edits only the "version" line of each file in scripts/plugin-manifests.mjs VERSIONED, and the
// releases/download/plugin-v<version>/ links in ZIP_LINK_DOCS, then runs check-plugin-manifests.mjs.
// It refuses when the manifests don't agree on the current version: fix that first, by hand, with the check's help.
// Releasing the Claude zip stays a separate step (README "Install in Claude (plugin)").
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SOURCE, VERSIONED, ZIP_LINK_DOCS } from "./plugin-manifests.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const rootFlag = args.indexOf("--root");
const ROOT = rootFlag >= 0 ? resolve(args[rootFlag + 1]) : join(HERE, "..");
const wanted = args.filter((_, i) => rootFlag < 0 || (i !== rootFlag && i !== rootFlag + 1))[0];

function fail(message) {
  console.error(`bump-plugin: ${message}`);
  process.exit(1);
}

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
const VERSION_LINE = /^(\s*"version":\s*")(\d+\.\d+\.\d+)(",?\s*)$/m;

if (!wanted) fail("usage: node scripts/bump-plugin.mjs <patch|minor|major|X.Y.Z>");

const texts = Object.fromEntries(VERSIONED.map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));
const current = Object.fromEntries(
  VERSIONED.map((f) => {
    const lines = texts[f].match(new RegExp(VERSION_LINE.source, "gm")) ?? [];
    if (lines.length !== 1) fail(`${f} must have exactly one "version" line, found ${lines.length}`);
    return [f, texts[f].match(VERSION_LINE)[2]];
  }),
);
const from = current[SOURCE];
const differ = VERSIONED.filter((f) => current[f] !== from);
if (differ.length) {
  fail(`the manifests don't agree on the version (${SOURCE} says ${from}): ${differ.map((f) => `${f} ${current[f]}`).join(", ")}`);
}

const [, major, minor, patch] = from.match(SEMVER).map(Number);
const to =
  wanted === "major" ? `${major + 1}.0.0`
  : wanted === "minor" ? `${major}.${minor + 1}.0`
  : wanted === "patch" ? `${major}.${minor}.${patch + 1}`
  : SEMVER.test(wanted) ? wanted
  : fail(`"${wanted}" is not patch, minor, major or X.Y.Z`);
const order = (v) => v.split(".").map(Number);
const [a, b] = [order(to), order(from)];
const higher = a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
if (!higher) fail(`${to} is not higher than ${from}; a version only goes up (releases are immutable)`);

// Everything is checked before anything is written, so a refusal leaves every file as it was.
const oldLink = `releases/download/plugin-v${from}/unilytics-plugin.zip`;
const newLink = `releases/download/plugin-v${to}/unilytics-plugin.zip`;
const docs = Object.fromEntries(ZIP_LINK_DOCS.map((doc) => [doc, readFileSync(join(ROOT, doc), "utf8")]));
for (const doc of ZIP_LINK_DOCS) if (!docs[doc].includes(oldLink)) fail(`${doc} has no link to ${oldLink}; nothing was changed`);

for (const f of VERSIONED) writeFileSync(join(ROOT, f), texts[f].replace(VERSION_LINE, `$1${to}$3`));
for (const doc of ZIP_LINK_DOCS) writeFileSync(join(ROOT, doc), docs[doc].replaceAll(oldLink, newLink));

execFileSync(process.execPath, [join(HERE, "check-plugin-manifests.mjs"), "--root", ROOT], { stdio: "inherit" });
console.log(`bump-plugin: ${from} → ${to} in ${VERSIONED.length} manifests and ${ZIP_LINK_DOCS.length} docs`);
