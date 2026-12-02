# Forth Agent Skills & Headless MCP CLI

Ready-to-install agent skills (`SKILL.md` playbooks), plugin manifests, and a zero-dependency headless CLI (`forth-mcp`) for ecommerce operators, Shopify merchants, and wholesale resellers running autonomous workflows in Antigravity, Claude Code, Codex, Grok Bot, or Cursor.

## 1-Command Install

### Claude Code / Antigravity Plugin
```bash
/plugin marketplace add Reits0/forth-agent-skills
```

### Universal Agent Skills (`npx skills`)
```bash
npx skills add Reits0/forth-agent-skills
```

### Zero-Token Headless CLI (for cron jobs, Codex, Grok Bot, CI)
Run any tool across all 7 live MCP servers without loading 70+ KB of idle tool schemas into your agent's context window:

```bash
# Health-check all 7 live remote MCP servers
npx -y github:Reits0/forth-agent-skills ping

# List tools on a server
npx -y github:Reits0/forth-agent-skills tools forthclear

# Call a public tool directly (prints structured JSON)
npx -y github:Reits0/forth-agent-skills call forthclear search_inventory_semantic '{"query":"winter jackets bulk","limit":5}'

# Call an authenticated store tool with a scoped Bearer token / API key
FORTHROUTE_API_KEY="fr_..." npx -y github:Reits0/forth-agent-skills call forthroute get_returns_overview '{}'
```

## Included Skills (5 Playbooks)

1. **[wholesale-flipper-scout](skills/wholesale-flipper-scout/SKILL.md)** (`ForthClear`)
   Scans live B2B liquidation and overstock lots, compares wholesale unit cost against target resale margins, sets up saved-search alerts, and prepares quote or sourcing requests for human approval.
2. **[weekly-inventory-liquidation-autopilot](skills/weekly-inventory-liquidation-autopilot/SKILL.md)** (`Forthcast` + `ForthClear` + `ForthSource`)
   Runs a weekly Shopify inventory health brief: urgent stockouts, purchase-order sizing, late suppliers, and turning excess or dead stock into wholesale clearance lots.
3. **[daily-returns-triage](skills/daily-returns-triage/SKILL.md)** (`ForthRoute` + `ForthClear` + `TouchDrop`)
   Reviews pending Shopify returns, diagnoses prepaid label failures, flags defective SKUs, recommends keep-it vs. exchange rules, and prepares approval or decline actions for one-click confirmation.
4. **[3pl-and-supplier-scout](skills/3pl-and-supplier-scout/SKILL.md)** (`ForthMatch` + `ForthSource`)
   Shortlists matching 3PL fulfillment warehouses by country and order volume, models supplier landed costs, compares factory quotes, and checks OFAC sanctions before wiring a deposit.
5. **[lapsed-vip-postcard-winback](skills/lapsed-vip-postcard-winback/SKILL.md)** (`TouchDrop B2B` + `Forthcast`)
   Checks hero-SKU stock cover, models postcard winback ROI by region, and generates a sample postcard preview for lapsed high-value buyers.

## All 7 Live Remote MCP Endpoints (Streamable HTTP)

| Server ID | Product | Remote MCP URL | Auth |
| --- | --- | --- | --- |
| `forthclear` | **ForthClear** (Wholesale Liquidation Marketplace) | `https://app.forthclear.io/mcp` | Public catalog & pricing; OAuth 2.1 / API key for quotes, orders, listings |
| `forthcast` | **Forthcast** (Shopify Inventory Forecasting) | `https://app.forthcast.io/mcp` | Public calculators; OAuth 2.1 (`inventory:read`) for live store data |
| `forthroute` | **ForthRoute** (Shopify Returns & Labels) | `https://app.forthroute.io/mcp` | Public ROI calculators; OAuth 2.1 / API key (`returns:read`, `returns:write`) |
| `forthmatch` | **ForthMatch** (3PL Warehouse Directory) | `https://forthmatch.io/mcp` | Public search & profiles |
| `forthsource` | **ForthSource** (Supplier Intelligence) | `https://app.forthsource.io/mcp` | Public landed-cost, OFAC & quote comparison tools |
| `touchdrop-b2b` | **TouchDrop B2B** (Postcard Retention) | `https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b` | Public preview & ROI calculator |
| `touchdrop-b2c` | **TouchDrop B2C** (Single Postcards) | `https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2c` | Public preview & pricing |

Or copy [`mcp.json`](mcp.json) directly into your MCP client config.

## Safety & Human-in-the-Loop

All skills are read-first by default. They prepare concrete numbers, tables, and draft actions, and ask the operator for explicit approval before submitting quotes, approving or declining returns, publishing listings, or mailing a batch.

## License

MIT
