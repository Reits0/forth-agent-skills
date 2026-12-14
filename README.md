# Forth Agent Skills & Headless MCP CLI

Ready-to-install agent skills (`SKILL.md` playbooks), plugin manifests, and a zero-dependency headless CLI (`forth-mcp`) for ecommerce operators, Shopify merchants, and wholesale resellers running autonomous workflows in Antigravity, Claude Code, Codex, Grok Bot, or Cursor.

## 1-Command Install

### Claude Code / Antigravity Plugin
```bash
/plugin marketplace add Reits0/forth-agent-skills
/plugin install forth-agent-skills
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
5. **[lapsed-vip-postcard-winback](skills/lapsed-vip-postcard-winback/SKILL.md)** (`TouchDrop B2B & B2C` + `Forthcast`)
   Checks hero-SKU stock cover, models postcard winback ROI by region, generates sample proofs for lapsed high-value buyers, and drafts one-off personal VIP thank-you postcards via `touchdrop-b2c`.

## All 7 Live Remote MCP Endpoints (Streamable HTTP)

| Server ID | Product | Remote MCP URL | Auth |
| --- | --- | --- | --- |
| `forthclear` | **[ForthClear](https://forthclear.io/?utm_source=github&utm_medium=forth_agent_skills)** (Wholesale Liquidation Marketplace) | `https://app.forthclear.io/mcp` | Public catalog & pricing; OAuth 2.1 / API key for quotes, orders, listings |
| `forthcast` | **[Forthcast](https://www.forthcast.io/?utm_source=github&utm_medium=forth_agent_skills)** (Shopify Inventory Forecasting) | `https://app.forthcast.io/mcp` | Public calculators; OAuth 2.1 (`inventory:read`) for live store data |
| `forthroute` | **[ForthRoute](https://forthroute.io/?utm_source=github&utm_medium=forth_agent_skills)** (Shopify Returns & Labels) | `https://app.forthroute.io/mcp` | Public ROI calculators; OAuth 2.1 / API key (`returns:read`, `returns:write`) |
| `forthmatch` | **[ForthMatch](https://forthmatch.io/?utm_source=github&utm_medium=forth_agent_skills)** (3PL Warehouse Directory) | `https://forthmatch.io/mcp` | Public search & profiles |
| `forthsource` | **[ForthSource](https://forthsource.io/?utm_source=github&utm_medium=forth_agent_skills)** (Supplier Intelligence) | `https://app.forthsource.io/mcp` | Public landed-cost, OFAC & quote comparison tools |
| `touchdrop-b2b` | **[TouchDrop B2B](https://touchdrop.co/?utm_source=github&utm_medium=forth_agent_skills)** (Postcard Retention) | `https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b` | Public preview & ROI calculator |
| `touchdrop-b2c` | **[TouchDrop B2C](https://touchdrop.co/?utm_source=github&utm_medium=forth_agent_skills)** (Single Postcards) | `https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2c` | Public preview & pricing |

Or copy [`mcp.json`](mcp.json) directly into your MCP client config.

### Windsurf (`mcp_config.json`)

Windsurf Cascade expects `serverUrl` for remote Streamable HTTP MCP servers inside `~/.codeium/windsurf/mcp_config.json` (Windows: `%USERPROFILE%\.codeium\windsurf\mcp_config.json`).

**Forthsuite ecommerce ops servers (5 servers):**

```json
{
  "mcpServers": {
    "forthclear": {
      "serverUrl": "https://app.forthclear.io/mcp"
    },
    "forthcast": {
      "serverUrl": "https://app.forthcast.io/mcp"
    },
    "forthroute": {
      "serverUrl": "https://app.forthroute.io/mcp"
    },
    "forthmatch": {
      "serverUrl": "https://forthmatch.io/mcp"
    },
    "forthsource": {
      "serverUrl": "https://app.forthsource.io/mcp"
    }
  }
}
```

**TouchDrop direct mail postcard servers (standalone):**

```json
{
  "mcpServers": {
    "touchdrop-b2b": {
      "serverUrl": "https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b"
    },
    "touchdrop-b2c": {
      "serverUrl": "https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2c"
    }
  }
}
```

Save `mcp_config.json` and refresh the MCP panel in Cascade (note: Windsurf enforces a ~100 active-tool cap across enabled servers, so enable only the servers you need).

### One-Click Install in Claude Directory

Four servers are already live in Anthropic's official Claude Connector Directory (install directly in Claude Web, Desktop, or Code):

| Server | Claude Directory | Also Live On |
| --- | --- | --- |
| **ForthSource Supplier Intel** | [Install in Claude](https://claude.ai/plugins/id/plugin_01GQ3LJuNdkxQtPNXvR48hfk?via=directory) | Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper (Bronze), Toolradar |
| **ForthRoute Returns** | [Install in Claude](https://claude.ai/plugins/id/plugin_01VpbCDkRhUUdvs7siAryqzW?via=directory) | Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper (Bronze), Toolradar |
| **Forthcast Inventory** | [Install in Claude](https://claude.ai/plugins/id/plugin_01DeapRvA6czVkpw7qm3PeYC?via=directory) | ChatGPT Apps, Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper (Silver), Toolradar |
| **ForthMatch 3PL Directory** | [Install in Claude](https://claude.ai/plugins/id/plugin_01XUZ9WAfdTZShAFvqXN54Am?via=directory) | Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper (Bronze), Toolradar |
| **ForthClear** | In review (connect via URL: `https://app.forthclear.io/mcp`) | ChatGPT Apps, Meta Muse, Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper (Silver), Toolradar |
| **TouchDrop B2B & B2C** | In review (connect via `/mcp/b2b` or `/mcp/b2c`) | Official MCP Registry, `grok-build.directory` (B2B & B2C), Apify Store (B2B), Glama, Toolradar |

- **Grok Build Directory (`grok-build.directory`):** 7/7 live (`forthclear`, `forthcast`, `forthroute`, `forthmatch`, `forthsource`, `touchdrop-b2b`, `touchdrop-b2c`)
- **Apify Store (`apify.com/forthsuite`):** 6/6 live Actors + Standby MCP Servers (`forthclear-wholesale-closeouts`, `forthmatch-3pl-directory-matcher`, `forthsource-supplier-verifier`, `touchdrop-direct-mail-postcards`, `shopify-oos-revenue-grader`, `shopify-returns-policy-grader`)

### One-Click Install in AWS Kiro

| Server | One-Click Install |
| --- | --- |
| **ForthClear** | [Add ForthClear to Kiro](https://kiro.dev/launch/mcp/add?name=forthclear&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthclear.io%2Fmcp%22%7D) |
| **Forthcast Inventory** | [Add Forthcast to Kiro](https://kiro.dev/launch/mcp/add?name=forthcast&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthcast.io%2Fmcp%22%7D) |
| **ForthRoute Returns** | [Add ForthRoute to Kiro](https://kiro.dev/launch/mcp/add?name=forthroute&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthroute.io%2Fmcp%22%7D) |
| **ForthMatch 3PL Directory** | [Add ForthMatch to Kiro](https://kiro.dev/launch/mcp/add?name=forthmatch&config=%7B%22url%22%3A%22https%3A%2F%2Fforthmatch.io%2Fmcp%22%7D) |
| **ForthSource Supplier Intel** | [Add ForthSource to Kiro](https://kiro.dev/launch/mcp/add?name=forthsource&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthsource.io%2Fmcp%22%7D) |
| **TouchDrop B2B Postcards** | [Add TouchDrop B2B to Kiro](https://kiro.dev/launch/mcp/add?name=touchdrop-b2b&config=%7B%22url%22%3A%22https%3A%2F%2Ftouchdrop-studio-v3-829732776334.us-central1.run.app%2Fmcp%2Fb2b%22%7D) |
| **TouchDrop B2C Postcards** | [Add TouchDrop B2C to Kiro](https://kiro.dev/launch/mcp/add?name=touchdrop-b2c&config=%7B%22url%22%3A%22https%3A%2F%2Ftouchdrop-studio-v3-829732776334.us-central1.run.app%2Fmcp%2Fb2c%22%7D) |

## Privacy Policy & Support

- **ForthClear:** [Privacy Policy](https://forthclear.io/privacy-policy) | Support: `info@forthclear.io` ([Contact](https://forthclear.io/contact))
- **Forthcast Inventory:** [Privacy Policy](https://www.forthcast.io/privacy-policy) | Support: `info@forthcast.io`
- **ForthRoute Returns:** [Privacy Policy](https://forthroute.io/privacy-policy) | Support: `returns@forthroute.io`
- **ForthMatch 3PL Directory:** [Privacy Policy](https://forthmatch.io/privacy-policy) | Support: `info@forthmatch.io`
- **ForthSource Supplier Intel:** [Privacy Policy](https://forthsource.io/privacy-policy) | Support: `info@forthsource.io`
- **TouchDrop Postcards (B2B & B2C):** [Privacy Policy](https://touchdrop.com.au/privacy) | Support: `support@touchdrop.com.au`

## Run on a Schedule (Daily or Weekly Autopilot)

Each playbook works best as a scheduled task in Claude, ChatGPT Tasks, Meta Muse, or a cron job running `forth-mcp`:

- **Daily wholesale scout (ForthClear):** `"Every morning at 9am, search ForthClear for new US-shipped electronics, LED lighting, or home goods bulk lots under $2,000, estimate resale margin, and list any strong matches."`
- **Monday inventory brief (Forthcast):** `"Every Monday at 8am, check my Forthcast inventory overview, urgent reorder quantities, overdue purchase orders, and any dead stock that should be cleared."`
- **Daily returns triage (ForthRoute):** `"Every weekday at 9am, check awaiting ForthRoute returns, diagnose any failed prepaid labels, and list recommended approvals or declines for my confirmation."`

## Safety & Human-in-the-Loop

All skills are read-first by default. They prepare concrete numbers, tables, and draft actions, and ask the operator for explicit approval before submitting quotes, approving or declining returns, publishing listings, or mailing a batch.

## License

MIT
