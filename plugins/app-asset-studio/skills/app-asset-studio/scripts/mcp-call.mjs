#!/usr/bin/env node
// Calls one App Asset Studio MCP tool with a Workspace API key and prints its JSON result.
// For agents whose client can't load the MCP server. Needs Node 22+ and nothing else.
//
//   node mcp-call.mjs list_apps
//   node mcp-call.mjs create_upload '{"kind":"screenshot","filename":"a.png","contentType":"image/png","bytes":123}'
//   node mcp-call.mjs --list                 # every tool with its input schema
//
// URL:  --url, else $APP_ASSET_STUDIO_URL (with or without /mcp), else https://as-studio.franzonlabs.se.
// Key:  --key-file, else $APP_ASSET_STUDIO_API_KEY, else ~/.config/app-asset-studio/api-key.
// The names from before the product was renamed (APP_STORE_STUDIO_*, ~/.config/app-store-studio) still work.
// Exit: 0 ok, 1 usage/transport error, 2 the tool returned an error.
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

const DEFAULT_URL = "https://as-studio.franzonlabs.se";
const keyFile = (name) => join(homedir(), ".config", name, "api-key");
const DEFAULT_KEY_FILE = keyFile("app-asset-studio");
const env = (name) =>
  process.env[`APP_ASSET_STUDIO_${name}`] || process.env[`APP_STORE_STUDIO_${name}`];

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    url: { type: "string" },
    "key-file": { type: "string" },
    list: { type: "boolean" },
  },
});
const [name, args = "{}"] = positionals;
if (!values.list && !name) {
  console.error(
    "Usage: mcp-call.mjs [--url <url>] [--key-file <file>] <tool> [json args] | --list",
  );
  process.exit(1);
}

const base = (values.url ?? env("URL") ?? DEFAULT_URL).replace(/\/+$/, "");
const url = base.endsWith("/mcp") ? base : `${base}/mcp`;

function readKey() {
  if (values["key-file"]) return readFileSync(values["key-file"], "utf8").trim();
  const key = env("API_KEY");
  if (key) return key.trim();
  const file = [DEFAULT_KEY_FILE, keyFile("app-store-studio")].find(existsSync);
  if (file) return readFileSync(file, "utf8").trim();
  console.error(
    `No API key: set APP_ASSET_STUDIO_API_KEY, write it to ${DEFAULT_KEY_FILE} (mode 600) or pass --key-file.`,
  );
  process.exit(1);
}

const request = values.list
  ? { method: "tools/list", params: {} }
  : { method: "tools/call", params: { name, arguments: JSON.parse(args) } };

const res = await fetch(url, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${readKey()}`,
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": "2025-06-18",
  },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, ...request }),
});
const text = await res.text();
if (!res.ok) {
  console.error(`HTTP ${res.status}: ${text}`);
  process.exit(1);
}
const message = JSON.parse(text.startsWith("{") ? text : (/^data: (.*)$/m.exec(text)?.[1] ?? ""));
if (message.error) {
  console.error(JSON.stringify(message.error));
  process.exit(1);
}
const result = message.result;
if (values.list) {
  console.log(JSON.stringify(result.tools, null, 2));
} else {
  console.log(result.content?.[0]?.text ?? "");
  if (result.isError) process.exit(2);
}
