// The plugin's manifests, one per AI, all in plugins/unilytics (UNI-2148). Shared by check-plugin-manifests.mjs and
// bump-plugin.mjs, so the check and the bump always agree on which files carry the version.
//
// The source of the shared fields (name, version, description, author, links, licence, keywords) is the open Agent
// Plugins manifest, plugins/unilytics/plugin.json: Codex and Cursor read it as is. Every other manifest repeats those
// fields, and the check fails when one differs.

export const PLUGIN_DIR = "plugins/unilytics";
export const SERVER_URL = "https://mcp.unilytics.ai/mcp";

// The source: Agent Plugins 1.0.0 (https://agent-plugins.org), read by Codex and Cursor.
export const SOURCE = `${PLUGIN_DIR}/plugin.json`;

// Every file whose "version" a release bumps. The source comes first.
export const VERSIONED = [
  SOURCE,
  `${PLUGIN_DIR}/.claude-plugin/plugin.json`, // Claude (claude.ai, Claude apps, Claude Code)
  `${PLUGIN_DIR}/.cursor-plugin/plugin.json`, // Cursor's own format, read through .cursor-plugin/marketplace.json
  `${PLUGIN_DIR}/gemini-extension.json`, // Gemini CLI
];

// The Claude zip's download links name the version too (build-plugin.mjs --check fails until they agree).
export const ZIP_LINK_DOCS = ["README.md", "docs/user/claude-plugin.md"];

// What the Claude zip holds, relative to the plugin folder: a path equal to an entry, or under one ending in "/".
// Anything else in the folder (the other AIs' manifests, a future assets/ folder) stays out until it is listed here.
export const FOR_CLAUDE = [".claude-plugin/", ".mcp.json", "skills/"];
export const isForClaude = (path) => FOR_CLAUDE.some((p) => (p.endsWith("/") ? path.startsWith(p) : path === p));

// The shared text says "your AI"; Claude's manifest says "Claude" in its place.
export const AI_WORDS = "your AI";
export const CLAUDE_WORDS = "Claude";
