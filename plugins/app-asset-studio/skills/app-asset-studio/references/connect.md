# Connecting to App Asset Studio

The MCP server is `<instance>/mcp` (`https://as-studio.franzonlabs.se/mcp`, unless the user names another address). It speaks Streamable HTTP and authenticates with `Authorization: Bearer <key>`; no browser login is involved.

## The API key

Only the user can make one: in the builder, **API Keys → API keys for external use** (`<instance>/settings/keys#connect-agent`), where **Connect your agent** also shows these steps with their key filled in. It starts with `ass_` and is shown once. It is a secret, so the user puts it in place themselves (the plugin prompt, or an environment variable in their shell profile). Keep it out of the repo, URLs, commits and your replies. If the user pastes it into chat anyway, store it in `~/.config/app-asset-studio/api-key` with mode 600 and use it from there.

A 401 means the key is missing, mistyped or revoked: ask the user for a new one.

## Installing the server

**Claude Code** — the plugin bundles this skill and the server, and asks for the key and instance URL when it is enabled:

```
/plugin install app-asset-studio --marketplace carlfranzon/app-asset-studio
```

On Claude Code older than 2.1.275, run `/plugin marketplace add carlfranzon/app-asset-studio` first, then `/plugin install app-asset-studio@app-asset-studio`.

To change the key or URL later, run `/plugin`, open app-asset-studio under the installed plugins and configure its options. Without the plugin:

```sh
claude mcp add --scope user --transport http app-asset-studio https://as-studio.franzonlabs.se/mcp \
  --header "Authorization: Bearer $APP_ASSET_STUDIO_API_KEY"
```

**Codex** (`~/.codex/config.toml`):

```toml
[mcp_servers.app-asset-studio]
url = "https://as-studio.franzonlabs.se/mcp"
bearer_token_env_var = "APP_ASSET_STUDIO_API_KEY"
```

**Cursor and other JSON clients:**

```json
{
  "mcpServers": {
    "app-asset-studio": {
      "type": "http",
      "url": "https://as-studio.franzonlabs.se/mcp",
      "headers": { "Authorization": "Bearer ${env:APP_ASSET_STUDIO_API_KEY}" }
    }
  }
}
```

**The skill alone**, for agents other than Claude Code: `npx skills add carlfranzon/app-asset-studio -g`, with `-a codex` or `-a cursor` to pick the agent.

The product was called App Store Studio until December 2026. A plugin or server named `app-store-studio` is the old one: have the user remove it (`/plugin uninstall app-store-studio` in Claude Code) and install this one.

A client loads new MCP servers when a session starts, so the tools appear after the user restarts the agent.

## Calling tools without MCP

When the tools can't load in this session (the server was just added, or the client has no MCP), call each tool with the script next to this skill (Node 22+). It reads the key from `APP_ASSET_STUDIO_API_KEY`, else `~/.config/app-asset-studio/api-key`, and the URL from `APP_ASSET_STUDIO_URL`, else `https://as-studio.franzonlabs.se`:

```sh
node <skill dir>/scripts/mcp-call.mjs list_apps '{}'
node <skill dir>/scripts/mcp-call.mjs get_template '{"templateId":"tpl_…"}'
```

It prints the tool's JSON result and exits 2 on a tool error. To read the tool schemas: `node <skill dir>/scripts/mcp-call.mjs --list`.
