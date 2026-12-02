# Forth Agent Skills

Ready-to-install agent skills (`SKILL.md` playbooks) and MCP configs for ecommerce operators, Shopify merchants, and wholesale resellers running autonomous or scheduled workflows in Antigravity, Claude Code, Codex, or Cursor.

## Included Skills

1. **[wholesale-flipper-scout](skills/wholesale-flipper-scout/SKILL.md)** (`ForthClear`)
   Scans live B2B liquidation and overstock lots, compares wholesale unit cost against target resale margins, sets up saved-search alerts, and prepares quote or sourcing requests for human approval.
2. **[weekly-inventory-liquidation-autopilot](skills/weekly-inventory-liquidation-autopilot/SKILL.md)** (`Forthcast` + `ForthClear` + `ForthSource`)
   Runs a weekly Shopify inventory health brief: urgent stockouts, purchase-order sizing, late suppliers, and turning excess or dead stock into wholesale clearance lots.
3. **[daily-returns-triage](skills/daily-returns-triage/SKILL.md)** (`ForthRoute` + `ForthClear` + `TouchDrop`)
   Reviews pending Shopify returns, diagnoses prepaid label failures, flags defective SKUs, recommends keep-it vs. exchange rules, and prepares approval or decline actions for one-click confirmation.

## Live Remote MCP Endpoints (Streamable HTTP)

| Product | Remote MCP URL | Auth |
| --- | --- | --- |
| **ForthClear** (Wholesale Liquidation Marketplace) | `https://app.forthclear.io/mcp` | Public catalog & pricing; OAuth 2.1 for quotes, orders, and listings |
| **Forthcast** (Shopify Inventory Forecasting) | `https://app.forthcast.io/mcp` | Public calculators; OAuth 2.1 (`inventory:read`) for live store data |
| **ForthRoute** (Shopify Returns & Labels) | `https://app.forthroute.io/mcp` | Public ROI calculators; OAuth 2.1 (`returns:read`, optional `returns:write`) |
| **ForthMatch** (3PL Warehouse Directory) | `https://forthmatch.io/mcp` | Public search & profiles |
| **ForthSource** (Supplier Intelligence) | `https://app.forthsource.io/mcp` | Public landed-cost & supplier comparison tools |
| **TouchDrop B2B** (Postcard Retention) | `https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b` | Public preview & ROI calculator |

## Quick Install

Copy [`mcp.json`](mcp.json) into your MCP client config (or add individual servers with Claude Code):

```bash
claude mcp add --transport http forthclear https://app.forthclear.io/mcp
claude mcp add --transport http forthcast https://app.forthcast.io/mcp
claude mcp add --transport http forthroute https://app.forthroute.io/mcp
claude mcp add --transport http forthsource https://app.forthsource.io/mcp
```

Then copy any folder from `skills/` into your agent's skills directory (for example `~/.agents/skills/` or `.claude/skills/`).

## Safety & Human-in-the-Loop

All three skills are read-first by default. They prepare concrete numbers, tables, and draft actions, and ask the operator for explicit approval before submitting quotes, approving or declining returns, or publishing listings.

## License

MIT
