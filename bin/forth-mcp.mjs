#!/usr/bin/env node
/**
 * forth-mcp: Zero-dependency headless CLI for calling the 5 live Forthsuite
 * Streamable HTTP MCP servers from cron jobs, coding agents, or shell pipelines with
 * zero idle context-window overhead.
 *
 * Usage:
 *   forth-mcp servers [--profile wholesale|inventory|returns]
 *   forth-mcp ping [--profile wholesale|inventory|returns] [--timeout MS]
 *   forth-mcp config [--profile wholesale|inventory|returns] [--windsurf]
 *   forth-mcp tools <server> [--json] [--token T] [--timeout MS]
 *   forth-mcp call <server> <tool> ['{"arg":"val"}'] [--arg k=v ...] [--arg-str k=v ...] [--token T] [--timeout MS] [--raw]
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
    envToken: "FORTHSOURCE_API_KEY",
    label: "ForthSource Supplier Intelligence"
  }
};

const PROFILES = {
  wholesale: {
    servers: ["forthclear", "forthmatch", "forthsource"],
    description: "Wholesale closeout sourcing, 3PL matching, and factory supplier checks"
  },
  inventory: {
    servers: ["forthcast", "forthclear", "forthsource"],
    description: "Shopify inventory forecasting, purchase orders, backup suppliers, and overstock clearance"
  },
  returns: {
    servers: ["forthroute", "forthclear"],
    description: "Shopify returns triage, prepaid label diagnostics, and returned-stock liquidation"
  }
};

const PROTOCOL_VERSION = "2025-11-25";
const MAX_RESPONSE_BYTES = 4 * 1024 * 1024;
const MAX_TOOL_PAGES = 20;

async function readResponseTextBounded(res, maxBytes = MAX_RESPONSE_BYTES) {
  if (!res.body || typeof res.body.getReader !== "function") {
    const text = await res.text();
    if (Buffer.byteLength(text, "utf8") > maxBytes) {
      throw new Error(`MCP response exceeded ${maxBytes} byte limit`);
    }
    return text;
  }
  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        try { await reader.cancel(); } catch { /* ignore */ }
        throw new Error(`MCP response exceeded ${maxBytes} byte limit`);
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    try { reader.releaseLock(); } catch { /* ignore */ }
  }
  return Buffer.concat(chunks, total).toString("utf8");
}

function decodeSseEvents(text) {
  const events = [];
  const lines = text.split(/\r?\n/);
  let dataLines = [];
  const flush = () => {
    if (dataLines.length === 0) return;
    const raw = dataLines.join("\n").trim();
    dataLines = [];
    if (!raw || raw === "[DONE]") return;
    events.push(raw);
  };
  for (const line of lines) {
    if (line === "") {
      flush();
      continue;
    }
    if (line.startsWith(":")) continue;
    const colonIdx = line.indexOf(":");
    const field = colonIdx === -1 ? line : line.slice(0, colonIdx);
    let value = colonIdx === -1 ? "" : line.slice(colonIdx + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "data") {
      dataLines.push(value);
    }
  }
  flush();
  return events;
}

function isMatchingTerminalResponse(msg, expectedId) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return false;
  if (expectedId !== null && msg.id !== expectedId) return false;
  return Object.prototype.hasOwnProperty.call(msg, "result") || Object.prototype.hasOwnProperty.call(msg, "error");
}

function parseSseOrJson(text, expectedId = null, contentType = "") {
  const cleanText = String(text || "").replace(/^\uFEFF/, "");
  const trimmed = cleanText.trim();
  if (!trimmed) {
    throw new Error("Empty MCP response body (expected terminal JSON-RPC response)");
  }
  const ct = String(contentType || "").toLowerCase();
  const isSse = ct.includes("text/event-stream") || (!trimmed.startsWith("{") && !trimmed.startsWith("["));
  if (!isSse) {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      const match = parsed.find((item) => isMatchingTerminalResponse(item, expectedId));
      if (!match) {
        throw new Error(`No matching JSON-RPC response for id=${expectedId} in batch response`);
      }
      return match;
    }
    if (!isMatchingTerminalResponse(parsed, expectedId)) {
      throw new Error(`Unexpected JSON-RPC response (expected terminal result/error for id=${expectedId}, got id=${parsed?.id})`);
    }
    return parsed;
  }

  const eventPayloads = decodeSseEvents(cleanText);
  if (eventPayloads.length === 0) {
    throw new Error(`Unexpected non-JSON MCP response: ${trimmed.slice(0, 200)}`);
  }
  const parsed = [];
  for (const raw of eventPayloads) {
    try {
      const obj = JSON.parse(raw);
      if (Array.isArray(obj)) {
        for (const item of obj) parsed.push(item);
      } else {
        parsed.push(obj);
      }
    } catch {
      // ignore non-JSON keepalive payloads
    }
  }
  if (parsed.length === 0) {
    throw new Error(`No JSON-RPC payload found in SSE stream: ${trimmed.slice(0, 200)}`);
  }
  const exact = parsed.find((p) => isMatchingTerminalResponse(p, expectedId));
  if (!exact) {
    throw new Error(`SSE stream ended without terminal JSON-RPC response for id=${expectedId}`);
  }
  return exact;
}

async function rpc(url, method, params = {}, opts = {}) {
  const protocolVersion = opts.protocolVersion || PROTOCOL_VERSION;
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": protocolVersion,
    "User-Agent": "forth-mcp-cli/1.2.0"
  };
  if (opts.token) {
    headers.Authorization = `Bearer ${opts.token}`;
  }
  if (opts.sessionId) {
    headers["Mcp-Session-Id"] = opts.sessionId;
  }
  const reqId = opts.id ?? 1;
  const body = JSON.stringify({
    jsonrpc: "2.0",
    id: reqId,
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
  const contentType = res.headers.get("content-type") || "";
  const text = await readResponseTextBounded(res);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url} (${ms}ms): ${text.slice(0, 300)}`);
  }
  const payload = parseSseOrJson(text, reqId, contentType);
  return { payload, sessionId, ms, status: res.status };
}

async function initSession(url, token, timeoutMs = 30_000) {
  const init = await rpc(
    url,
    "initialize",
    {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "forth-mcp-cli", version: "1.2.0" }
    },
    { token, id: 1, timeoutMs }
  );
  if (init.payload?.error) {
    throw new Error(`MCP initialize error (${init.payload.error.code}): ${init.payload.error.message || JSON.stringify(init.payload.error)}`);
  }
  const protocolVersion = init.payload?.result?.protocolVersion;
  if (typeof protocolVersion !== "string" || !protocolVersion.trim()) {
    throw new Error("Invalid MCP initialize response: missing result.protocolVersion");
  }
  // Send MCP lifecycle handshake notification (best-effort; ignore non-2xx on stateless endpoints)
  try {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": protocolVersion,
      "User-Agent": "forth-mcp-cli/1.2.0"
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
  return { ...init, protocolVersion };
}

async function listAllTools(url, { token = null, sessionId = null, protocolVersion = PROTOCOL_VERSION, timeoutMs = 30_000 } = {}) {
  const allTools = [];
  const seenCursors = new Set();
  let cursor = undefined;
  let reqId = 2;
  let totalMs = 0;

  for (let page = 0; page < MAX_TOOL_PAGES; page++) {
    const params = cursor ? { cursor } : {};
    const list = await rpc(url, "tools/list", params, {
      token,
      sessionId,
      protocolVersion,
      id: reqId++,
      timeoutMs
    });
    totalMs += list.ms;
    if (list.payload?.error) {
      throw new Error(`tools/list error (${list.payload.error.code}): ${list.payload.error.message || JSON.stringify(list.payload.error)}`);
    }
    const result = list.payload?.result;
    if (!result || !Array.isArray(result.tools)) {
      throw new Error("Invalid MCP tools/list response: missing result.tools array");
    }
    allTools.push(...result.tools);
    const nextCursor = typeof result.nextCursor === "string" && result.nextCursor.trim() ? result.nextCursor : null;
    if (!nextCursor) {
      return { tools: allTools, ms: totalMs, pages: page + 1 };
    }
    if (seenCursors.has(nextCursor)) {
      throw new Error(`tools/list pagination cycle detected on cursor "${nextCursor}"`);
    }
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }
  throw new Error(`tools/list pagination exceeded maximum of ${MAX_TOOL_PAGES} pages`);
}

function getToken(serverCfg, cliToken, allowGenericFallback = false) {
  if (cliToken) return cliToken;
  if (serverCfg.envToken && process.env[serverCfg.envToken]) {
    return process.env[serverCfg.envToken];
  }
  if (allowGenericFallback && serverCfg.envToken && process.env.FORTH_MCP_TOKEN) {
    return process.env.FORTH_MCP_TOKEN;
  }
  return null;
}

function resolveProfileEntries(profileName) {
  if (profileName === null || profileName === undefined) return Object.entries(SERVERS);
  const profile = PROFILES[profileName];
  if (!profile) {
    throw new Error(`Unknown profile "${profileName}". Available profiles: ${Object.keys(PROFILES).join(", ")}`);
  }
  return profile.servers.map((id) => [id, SERVERS[id]]);
}

function usage() {
  const profileLines = Object.entries(PROFILES)
    .map(([name, p]) => `  ${name.padEnd(10)} ${p.servers.join(", ")} (${p.description})`)
    .join("\n");
  console.log(`forth-mcp v1.2.0 - Headless CLI for Forthsuite MCP servers

Commands:
  forth-mcp servers [--profile <name>]                List live Forthsuite MCP endpoints
  forth-mcp ping [--profile <name>] [--timeout MS]    Health-check servers with latency & tool count
  forth-mcp config [--profile <name>] [--windsurf]    Print ready-to-paste MCP client JSON
  forth-mcp tools <server> [--json]                   List available tools for a server (follows pagination)
  forth-mcp call <server> <tool> ['{...}'] [--arg k=v ...] [--arg-str k=v ...] [--token T] [--timeout MS] [--raw]
                                                      Call a tool and print structured output

Servers:  ${Object.keys(SERVERS).join(", ")}
Profiles:
${profileLines}
Auth:     Public tools need no token. For authenticated store/buyer tools pass --token <key> or set FORTHCLEAR_API_KEY / FORTHCAST_OAUTH_TOKEN / FORTHROUTE_API_KEY / FORTHSOURCE_API_KEY (or FORTH_MCP_TOKEN when calling a single auth-enabled server).`);
}

function parseScalar(raw) {
  if (raw === "true") return true;
  if (raw === "false") return false;
  if (raw === "null") return null;
  // Preserve leading-zero identifiers ("02138", "00123") and 16+ digit IDs (Shopify order IDs, tracking numbers) as strings
  if (/^-?(?:0|[1-9]\d*)(\.\d+)?$/.test(raw)) {
    if (!raw.includes(".")) {
      const digits = raw.startsWith("-") ? raw.slice(1) : raw;
      const n = Number(raw);
      if (digits.length < 16 && Number.isSafeInteger(n)) return n;
      return raw;
    }
    const n = Number(raw);
    if (Number.isFinite(n)) return n;
  }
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
  let cliTimeoutMs = null;
  let cliProfile = null;
  let wantJson = false;
  let wantRaw = false;
  let wantWindsurf = false;
  const kvArgs = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--token") {
      if (i + 1 >= args.length) throw new Error("--token requires a value.");
      cliToken = args[++i];
    } else if (a === "--timeout") {
      if (i + 1 >= args.length) throw new Error("--timeout requires a positive millisecond value.");
      const parsedMs = Number(args[++i]);
      if (!Number.isFinite(parsedMs) || parsedMs <= 0) throw new Error("--timeout must be a positive number of milliseconds.");
      cliTimeoutMs = parsedMs;
    } else if (a === "--profile") {
      if (i + 1 >= args.length) throw new Error(`--profile requires one of: ${Object.keys(PROFILES).join(", ")}`);
      cliProfile = String(args[++i]).trim().toLowerCase();
    } else if (a.startsWith("--profile=")) {
      cliProfile = a.slice("--profile=".length).trim().toLowerCase();
    } else if (a === "--arg") {
      if (i + 1 >= args.length) throw new Error("--arg requires key=value.");
      const pair = args[++i];
      const eq = pair.indexOf("=");
      if (eq === -1) throw new Error(`Invalid --arg "${pair}". Expected key=value.`);
      kvArgs[pair.slice(0, eq)] = parseScalar(pair.slice(eq + 1));
    } else if (a === "--arg-str") {
      if (i + 1 >= args.length) throw new Error("--arg-str requires key=value.");
      const pair = args[++i];
      const eq = pair.indexOf("=");
      if (eq === -1) throw new Error(`Invalid --arg-str "${pair}". Expected key=value.`);
      kvArgs[pair.slice(0, eq)] = pair.slice(eq + 1);
    } else if (a === "--json") {
      wantJson = true;
    } else if (a === "--raw") {
      wantRaw = true;
    } else if (a === "--windsurf") {
      wantWindsurf = true;
    } else {
      positional.push(a);
    }
  }

  const cmd = positional[0];

  if (cmd === "servers") {
    const entries = resolveProfileEntries(cliProfile);
    const out = entries.map(([id, cfg]) => ({
      id,
      url: cfg.url,
      envToken: cfg.envToken,
      label: cfg.label
    }));
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  if (cmd === "config") {
    const entries = resolveProfileEntries(cliProfile);
    const mcpServers = {};
    for (const [id, cfg] of entries) {
      mcpServers[id] = wantWindsurf
        ? { serverUrl: cfg.url }
        : { type: "http", url: cfg.url };
    }
    console.log(JSON.stringify({ mcpServers }, null, 2));
    return;
  }

  if (cmd === "ping") {
    const entries = resolveProfileEntries(cliProfile);
    const pingTimeout = cliTimeoutMs ?? 30_000;
    const results = await Promise.all(
      entries.map(async ([id, cfg]) => {
        try {
          // Never broadcast FORTH_MCP_TOKEN or --token across unrelated remote origins during ping
          const init = await initSession(cfg.url, null, pingTimeout);
          const list = await listAllTools(cfg.url, {
            token: null,
            sessionId: init.sessionId,
            protocolVersion: init.protocolVersion,
            timeoutMs: pingTimeout
          });
          const bytes = Buffer.byteLength(JSON.stringify({ tools: list.tools }), "utf8");
          return {
            server: id,
            ok: true,
            init_ms: init.ms,
            list_ms: list.ms,
            tools: list.tools.length,
            pages: list.pages,
            schema_kb: Number((bytes / 1024).toFixed(1)),
            url: cfg.url
          };
        } catch (err) {
          return { server: id, ok: false, error: err.message, url: cfg.url };
        }
      })
    );
    console.log(JSON.stringify(results, null, 2));
    if (results.some((r) => !r.ok)) process.exitCode = 1;
    return;
  }

  if (cmd !== "tools" && cmd !== "call") {
    console.error(`Unknown command "${cmd}".`);
    usage();
    process.exitCode = 2;
    return;
  }

  const serverName = positional[1];
  const cfg = SERVERS[serverName];
  if (!cfg) {
    console.error(`Unknown server "${serverName}". Available: ${Object.keys(SERVERS).join(", ")}`);
    process.exitCode = 2;
    return;
  }
  if (cliProfile !== null) {
    const allowedEntries = resolveProfileEntries(cliProfile);
    const allowedIds = allowedEntries.map(([id]) => id);
    if (!allowedIds.includes(serverName)) {
      console.error(`Server "${serverName}" is not in profile "${cliProfile}" (allowed: ${allowedIds.join(", ")})`);
      process.exitCode = 2;
      return;
    }
  }
  const token = getToken(cfg, cliToken, true);

  if (cmd === "tools") {
    const toolsTimeout = cliTimeoutMs ?? 30_000;
    const init = await initSession(cfg.url, token, toolsTimeout);
    const list = await listAllTools(cfg.url, {
      token,
      sessionId: init.sessionId,
      protocolVersion: init.protocolVersion,
      timeoutMs: toolsTimeout
    });
    const tools = list.tools;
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
      process.exitCode = 2;
      return;
    }
    let toolArgs = {};
    if (positional[3]) {
      toolArgs = JSON.parse(positional[3]);
    }
    Object.assign(toolArgs, kvArgs);
    const callTimeout = cliTimeoutMs ?? 60_000;
    const init = await initSession(cfg.url, token, Math.min(callTimeout, 30_000));
    const call = await rpc(
      cfg.url,
      "tools/call",
      { name: toolName, arguments: toolArgs },
      { token, sessionId: init.sessionId, protocolVersion: init.protocolVersion, id: 2, timeoutMs: callTimeout }
    );
    const hasError = Boolean(call.payload?.error) || Boolean(call.payload?.result?.isError);
    if (wantRaw) {
      console.log(JSON.stringify(call.payload, null, 2));
      if (hasError) process.exitCode = 1;
      return;
    }
    if (call.payload?.error) {
      console.error(JSON.stringify(call.payload.error, null, 2));
      process.exitCode = 1;
      return;
    }
    const res = call.payload?.result || {};
    if (res.structuredContent && typeof res.structuredContent === "object" && Object.keys(res.structuredContent).length > 0) {
      console.log(JSON.stringify(res.structuredContent, null, 2));
    } else if (Array.isArray(res.content)) {
      const textParts = res.content.filter((c) => c.type === "text").map((c) => c.text);
      console.log(textParts.join("\n"));
    } else {
      console.log(JSON.stringify(res, null, 2));
    }
    if (res.isError) process.exitCode = 1;
    return;
  }

  console.error(`Unknown command "${cmd}".`);
  usage();
  process.exitCode = 2;
}

main().catch((err) => {
  console.error(err.message || err);
  process.exitCode = 1;
});
