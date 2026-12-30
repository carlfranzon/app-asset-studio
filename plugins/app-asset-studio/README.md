# App Asset Studio for coding agents

[App Asset Studio](https://as-studio.franzonlabs.se) makes localized App Store screenshots, creatives and listing text. This plugin lets your coding agent use it from your app's own repo: the agent reads what the app does, takes the captures, writes the copy in every language, and hands you finished images to review.

It has two parts:

- **A skill** that tells the agent how to go from your repo to a finished listing.
- **An MCP server** (`https://as-studio.franzonlabs.se/mcp`) with the tools it uses.

## Install

First create an account and an API key: open [API Keys](https://as-studio.franzonlabs.se/settings/keys#connect-agent) and choose **Create key**. The same page shows the steps below with your key filled in.

### Claude Code

```
/plugin install app-asset-studio --marketplace carlfranzon/app-asset-studio
```

Claude Code asks for your API key and keeps it in your keychain. Restart the session to load the tools. On a version older than 2.1.275, add the marketplace first:

```
/plugin marketplace add carlfranzon/app-asset-studio
/plugin install app-asset-studio@app-asset-studio
```

### Codex

Add the server to `~/.codex/config.toml`:

```toml
[mcp_servers.app-asset-studio]
url = "https://as-studio.franzonlabs.se/mcp"
http_headers = { Authorization = "Bearer YOUR_API_KEY" }
```

Then add the skill and restart Codex:

```sh
npx skills add carlfranzon/app-asset-studio -g -a codex
```

### Cursor

Add the server to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "app-asset-studio": {
      "url": "https://as-studio.franzonlabs.se/mcp",
      "headers": { "Authorization": "Bearer YOUR_API_KEY" }
    }
  }
}
```

Then add the skill and restart Cursor:

```sh
npx skills add carlfranzon/app-asset-studio -g -a cursor
```

### Other agents

Any client that speaks MCP over Streamable HTTP works: use the address `https://as-studio.franzonlabs.se/mcp` with the header `Authorization: Bearer YOUR_API_KEY`. Add the skill with `npx skills add carlfranzon/app-asset-studio -g`.

Keep the key in your home folder, never in a repo. You can revoke it on the API Keys page at any time.

## Use it

In your app's repo, ask for what you want:

- "Make the App Store screenshots for this app, in English and Swedish."
- "The settings screen changed. Take new captures and update the listing."
- "Add Japanese, and shorten any headline that doesn't fit."

## This repository

The files here are copied from the App Asset Studio codebase at each release, so changes made here are overwritten. Open an issue to report a problem or suggest something. MIT licensed, except the App Asset Studio name and icon. App Asset Studio itself is a separate, hosted service.
