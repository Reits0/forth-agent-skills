#!/usr/bin/env node
/**
 * forth-mcp: Zero-dependency headless CLI for calling the 7 live Forthsuite & TouchDrop
 * Streamable HTTP MCP servers from cron jobs, coding agents, or shell pipelines with
 * zero idle context-window overhead.
 *
 * Usage:
 *   forth-mcp servers
 *   forth-mcp ping
 *   forth-mcp tools <server> [--json]
 *   forth-mcp call <server> <tool> ['{"arg":"val"}'] [--token <bearer>] [--raw]
 */

const SERVERS = {
  forthclear: {
    url: "https://app.forthclear.io/mcp",
    envToken: "FORTHCLEAR_API_KEY",
    label: "ForthClear Wholesale Liquidation Marketplace"
  },
  forthcast: {
    url: "https://app.forthcast.io/mcp",
    envToken: "FORTHCAST_OAUTH_TOKEN",
    label: "Forthcast Shopify Inventory Forecasting"
  },
  forthroute: {
    url: "https://app.forthroute.io/mcp",
    envToken: "FORTHROUTE_API_KEY",
    label: "ForthRoute Shopify Returns & Labels"
  },
  forthmatch: {
    url: "https://forthmatch.io/mcp",
    envToken: null,
    label: "ForthMatch 3PL Warehouse Directory"
  },
  forthsource: {
    url: "https://app.forthsource.io/mcp",
    envToken: null,
    label: "ForthSource Supplier Intelligence"
  },
  "touchdrop-b2b": {
    url: "https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b",
    envToken: null,
    label: "TouchDrop B2B Postcard Retention"
  },
  "touchdrop-b2c": {
    url: "https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2c",
    envToken: null,
    label: "TouchDrop B2C Postcards"
  }
};

const PROTOCOL_VERSION = "2025-06-18";

function parseSseOrJson(text) {
  const trimmed = text.trim();
  if (!trimmed) return {};
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return JSON.parse(trimmed);
  }
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);
  if (dataLines.length === 0) {
    throw new Error(`Unexpected non-JSON MCP response: ${trimmed.slice(0, 200)}`);
  }
  return JSON.parse(dataLines[dataLines.length - 1]);
}

async function rpc(url, method, params = {}, opts = {}) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": PROTOCOL_VERSION,
    "User-Agent": "forth-mcp-cli/1.1.0"
  };
  if (opts.token) {
    headers.Authorization = `Bearer ${opts.token}`;
  }
  if (opts.sessionId) {
    headers["Mcp-Session-Id"] = opts.sessionId;
  }
  const body = JSON.stringify({
    jsonrpc: "2.0",
    id: opts.id ?? 1,
    method,
    params
  });
  const started = Date.now();
  const res = await fetch(url, {
    method: "POST",
    headers,
    body,
    signal: AbortSignal.timeout(opts.timeoutMs ?? 30_000)
  });
  const ms = Date.now() - started;
  const sessionId = res.headers.get("mcp-session-id") || opts.sessionId || null;
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url} (${ms}ms): ${text.slice(0, 300)}`);
  }
  const payload = parseSseOrJson(text);
  return { payload, sessionId, ms, status: res.status };
}

async function initSession(url, token) {
  const init = await rpc(
    url,
    "initialize",
    {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "forth-mcp-cli", version: "1.1.0" }
    },
    { token, id: 1 }
  );
  // Send MCP lifecycle handshake notification (best-effort; ignore non-2xx on stateless endpoints)
  try {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "User-Agent": "forth-mcp-cli/1.1.0"
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (init.sessionId) headers["Mcp-Session-Id"] = init.sessionId;
    await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized", params: {} }),
      signal: AbortSignal.timeout(10_000)
    });
  } catch {
    // Non-fatal on stateless servers
  }
  return init;
}

function getToken(serverCfg, cliToken) {
  return cliToken || (serverCfg.envToken ? process.env[serverCfg.envToken] : null) || process.env.FORTH_MCP_TOKEN || null;
}

function usage() {
  console.log(`forth-mcp v1.1.0 - Headless CLI for Forthsuite & TouchDrop MCP servers

Commands:
  forth-mcp servers                                   List all 7 live MCP endpoints
  forth-mcp ping                                      Health-check all 7 servers with latency & tool count
  forth-mcp tools <server> [--json]                   List available tools for a server
  forth-mcp call <server> <tool> ['{...}'] [--arg k=v ...] [--token T] [--raw]
                                                      Call a tool and print structured output

Servers: ${Object.keys(SERVERS).join(", ")}
Auth:    Public tools need no token. For authenticated store/buyer tools pass --token <key> or set FORTHCLEAR_API_KEY / FORTHCAST_OAUTH_TOKEN / FORTHROUTE_API_KEY / FORTH_MCP_TOKEN.`);
}

function parseScalar(raw) {
  if (raw === "true") return true;
  if (raw === "false") return false;
  if (raw === "null") return null;
  // Preserve leading-zero identifiers like postal codes ("02138") or SKUs ("00123") as strings
  if (/^-?(?:0|[1-9]\d*)(\.\d+)?$/.test(raw)) return Number(raw);
  if ((raw.startsWith("{") && raw.endsWith("}")) || (raw.startsWith("[") && raw.endsWith("]"))) {
    try { return JSON.parse(raw); } catch { /* fall through */ }
  }
  return raw;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === "-h" || args[0] === "--help") {
    usage();
    process.exit(0);
  }

  let cliToken = null;
  let wantJson = false;
  let wantRaw = false;
  const kvArgs = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--token" && i + 1 < args.length) {
      cliToken = args[++i];
    } else if (a === "--arg" && i + 1 < args.length) {
      const pair = args[++i];
      const eq = pair.indexOf("=");
      if (eq === -1) throw new Error(`Invalid --arg "${pair}". Expected key=value.`);
      kvArgs[pair.slice(0, eq)] = parseScalar(pair.slice(eq + 1));
    } else if (a === "--json") {
      wantJson = true;
    } else if (a === "--raw") {
      wantRaw = true;
    } else {
      positional.push(a);
    }
  }

  const cmd = positional[0];

  if (cmd === "servers") {
    const out = Object.entries(SERVERS).map(([id, cfg]) => ({
      id,
      url: cfg.url,
      envToken: cfg.envToken,
      label: cfg.label
    }));
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === "ping") {
    const results = await Promise.all(
      Object.entries(SERVERS).map(async ([id, cfg]) => {
        try {
          const token = getToken(cfg, cliToken);
          const init = await initSession(cfg.url, token);
          const list = await rpc(cfg.url, "tools/list", {}, { token, sessionId: init.sessionId, id: 2 });
          const tools = list.payload?.result?.tools || [];
          const bytes = Buffer.byteLength(JSON.stringify(list.payload?.result || {}), "utf8");
          return {
            server: id,
            ok: true,
            init_ms: init.ms,
            list_ms: list.ms,
            tools: tools.length,
            schema_kb: Number((bytes / 1024).toFixed(1)),
            url: cfg.url
          };
        } catch (err) {
          return { server: id, ok: false, error: err.message, url: cfg.url };
        }
      })
    );
    console.log(JSON.stringify(results, null, 2));
    if (results.some((r) => !r.ok)) process.exit(1);
    return;
  }

  const serverName = positional[1];
  const cfg = SERVERS[serverName];
  if (!cfg) {
    console.error(`Unknown server "${serverName}". Available: ${Object.keys(SERVERS).join(", ")}`);
    process.exit(2);
  }
  const token = getToken(cfg, cliToken);

  if (cmd === "tools") {
    const init = await initSession(cfg.url, token);
    const list = await rpc(cfg.url, "tools/list", {}, { token, sessionId: init.sessionId, id: 2 });
    const tools = list.payload?.result?.tools || [];
    if (wantJson) {
      console.log(JSON.stringify(tools, null, 2));
    } else {
      for (const t of tools) {
        const req = (t.inputSchema?.required || []).join(", ");
        console.log(`${t.name}${req ? ` (required: ${req})` : ""}\n  ${(t.description || "").replace(/\s+/g, " ").slice(0, 140)}`);
      }
    }
    return;
  }

  if (cmd === "call") {
    const toolName = positional[2];
    if (!toolName) {
      console.error("Usage: forth-mcp call <server> <tool> ['{\"arg\":\"val\"}']");
      process.exit(2);
    }
    let toolArgs = {};
    if (positional[3]) {
      toolArgs = JSON.parse(positional[3]);
    }
    Object.assign(toolArgs, kvArgs);
    const init = await initSession(cfg.url, token);
    const call = await rpc(
      cfg.url,
      "tools/call",
      { name: toolName, arguments: toolArgs },
      { token, sessionId: init.sessionId, id: 2 }
    );
    if (wantRaw) {
      console.log(JSON.stringify(call.payload, null, 2));
      return;
    }
    if (call.payload?.error) {
      console.error(JSON.stringify(call.payload.error, null, 2));
      process.exit(1);
    }
    const res = call.payload?.result || {};
    if (res.structuredContent) {
      console.log(JSON.stringify(res.structuredContent, null, 2));
    } else if (Array.isArray(res.content)) {
      const textParts = res.content.filter((c) => c.type === "text").map((c) => c.text);
      console.log(textParts.join("\n"));
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    if (res.isError) process.exit(1);
    return;
  }

  console.error(`Unknown command "${cmd}".`);
  usage();
  process.exit(2);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
