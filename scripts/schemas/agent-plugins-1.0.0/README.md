# Agent Plugins 1.0.0 schemas

`plugin.schema.json` and `mcp.schema.json` are unmodified copies of
https://agent-plugins.org/schemas/1.0.0/plugin.schema.json and
https://agent-plugins.org/schemas/1.0.0/mcp.schema.json, from
[agentplugins/agent-plugins-spec](https://github.com/agentplugins/agent-plugins-spec) (Apache License 2.0).
`scripts/check-plugin-manifests.mjs` validates `plugins/unilytics/plugin.json` and `plugins/unilytics/mcp.json`
against them, offline. They are kept here so a CI run never depends on that site being up.
