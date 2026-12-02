# Cline / Agent Installation Guide (`llms-install.md`)

All 7 Forthsuite and TouchDrop MCP servers are **hosted remote Streamable HTTP MCP servers**. No local build, Python/Node runtime, or Docker container is required to connect them in Cline.

## Streamable HTTP Configuration (Recommended)

Add any or all of the servers below to your Cline MCP settings JSON (`cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "forthclear": {
      "type": "streamableHttp",
      "url": "https://app.forthclear.io/mcp"
    },
    "forthcast": {
      "type": "streamableHttp",
      "url": "https://app.forthcast.io/mcp"
    },
    "forthroute": {
      "type": "streamableHttp",
      "url": "https://app.forthroute.io/mcp"
    },
    "forthmatch": {
      "type": "streamableHttp",
      "url": "https://forthmatch.io/mcp"
    },
    "forthsource": {
      "type": "streamableHttp",
      "url": "https://app.forthsource.io/mcp"
    },
    "touchdrop-b2b": {
      "type": "streamableHttp",
      "url": "https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b"
    },
    "touchdrop-b2c": {
      "type": "streamableHttp",
      "url": "https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2c"
    }
  }
}
```

## Authentication Notes
- **Public / No Auth Required:**
  - `forthmatch`, `forthsource`, `touchdrop-b2b`, `touchdrop-b2c`: all tools work immediately with zero credentials.
  - `forthclear`, `forthcast`, `forthroute`: public catalog search and ROI/inventory/returns calculators work immediately with zero credentials.
- **Account / Store Tools (OAuth 2.1 + PKCE or Bearer API Key):**
  - `forthclear`: OAuth 2.1 or personal MCP API key from `https://app.forthclear.io/account-settings` (`Authorization: Bearer <key>`).
  - `forthcast`: OAuth 2.1 (`inventory:read`) linking your Shopify store in Forthcast.
  - `forthroute`: OAuth 2.1 (`returns:read`, optional `returns:write`) or store API key from Settings -> Integrations (`Authorization: Bearer <key>`).

## Verify Connection
Run the zero-dependency health check from any terminal with Node 18+:

```bash
npx -y github:Reits0/forth-agent-skills ping
```
