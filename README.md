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
Run any tool across all 5 live Forthsuite MCP servers without loading idle tool schemas into your agent's context window, or scope commands to a task profile (`--profile wholesale|inventory|returns`):

```bash
# Health-check all 5 live Forthsuite MCP servers (or scope to one profile)
npx -y github:Reits0/forth-agent-skills ping
npx -y github:Reits0/forth-agent-skills ping --profile wholesale

# Generate a task-scoped MCP config JSON (wholesale, inventory, or returns)
npx -y github:Reits0/forth-agent-skills config --profile returns

# List tools on a server
npx -y github:Reits0/forth-agent-skills tools forthclear

# Call a public tool directly (prints structured JSON)
npx -y github:Reits0/forth-agent-skills call forthclear search_inventory_semantic '{"query":"winter jackets bulk","limit":5}'

# Call an authenticated store tool with a scoped Bearer token / API key
FORTHROUTE_API_KEY="fr_..." npx -y github:Reits0/forth-agent-skills call forthroute get_returns_overview '{}'
```

## Included Skills (4 Playbooks)

1. **[wholesale-flipper-scout](skills/wholesale-flipper-scout/SKILL.md)** (`ForthClear`)
   Scans live B2B liquidation and overstock lots, compares wholesale unit cost against target resale margins, sets up saved-search alerts, and prepares quote or sourcing requests for human approval.
2. **[weekly-inventory-liquidation-autopilot](skills/weekly-inventory-liquidation-autopilot/SKILL.md)** (`Forthcast` + `ForthClear` + `ForthSource`)
   Runs a weekly Shopify inventory health brief: urgent stockouts, purchase-order sizing, late suppliers, and turning excess or dead stock into wholesale clearance lots.
3. **[daily-returns-triage](skills/daily-returns-triage/SKILL.md)** (`ForthRoute` + `ForthClear`)
   Reviews pending Shopify returns, diagnoses prepaid label failures, flags defective SKUs, recommends keep-it vs. exchange rules, and prepares approval or decline actions for one-click confirmation.
4. **[3pl-and-supplier-scout](skills/3pl-and-supplier-scout/SKILL.md)** (`ForthMatch` + `ForthSource`)
   Shortlists matching 3PL fulfillment warehouses by country and order volume, models supplier landed costs, compares factory quotes, and checks OFAC sanctions before wiring a deposit.

## Ready-to-Import Workflow Templates (n8n, Make, Shopify)

1. **[n8n Wholesale Deal Scout](templates/n8n/README.md)** ([`forthclear-wholesale-scout.json`](templates/n8n/forthclear-wholesale-scout.json)): Drop-in n8n 3.6.0+ Streamable HTTP MCP workflow for scanning live wholesale lots, modeling resale margins, and preparing sourcing briefs.
2. **[Make + Claude Cowork Daily Overstock Alert](templates/make-claude-cowork/README.md)** ([`forthclear-daily-overstock-alert.json`](templates/make-claude-cowork/forthclear-daily-overstock-alert.json)): Scheduled or webhook-triggered Make JSON-RPC scenario connecting Claude Cowork (`com.make/mcp-server`) to live ForthClear inventory.
3. **[Shopify + ForthClear Side-by-Side `.mcp.json`](templates/shopify-claude-commerce/README.md)** ([`.mcp.json`](templates/shopify-claude-commerce/.mcp.json)): Pair `@shopify/dev-mcp` with ForthClear to price slow-moving Shopify SKUs for B2B liquidation.

## All 5 Live Remote MCP Endpoints (Streamable HTTP)

| Server ID | Product | Remote MCP URL | Auth |
| --- | --- | --- | --- |
| `forthclear` | **[ForthClear](https://forthclear.io/?utm_source=github&utm_medium=forth_agent_skills)** (Wholesale Liquidation Marketplace) | `https://app.forthclear.io/mcp` | Public catalog & pricing; OAuth 2.1 / API key for quotes, orders, listings |
| `forthcast` | **[Forthcast](https://www.forthcast.io/?utm_source=github&utm_medium=forth_agent_skills)** (Shopify Inventory Forecasting) | `https://app.forthcast.io/mcp` | Public calculators; OAuth 2.1 (`inventory:read`) for live store data |
| `forthroute` | **[ForthRoute](https://forthroute.io/?utm_source=github&utm_medium=forth_agent_skills)** (Shopify Returns & Labels) | `https://app.forthroute.io/mcp` | Public ROI calculators; OAuth 2.1 / API key (`returns:read`, `returns:write`) |
| `forthmatch` | **[ForthMatch](https://forthmatch.io/?utm_source=github&utm_medium=forth_agent_skills)** (3PL Warehouse Directory) | `https://forthmatch.io/mcp` | Public search & profiles |
| `forthsource` | **[ForthSource](https://forthsource.io/?utm_source=github&utm_medium=forth_agent_skills)** (Supplier Intelligence) | `https://app.forthsource.io/mcp` | Public landed-cost, OFAC & quote comparison tools |

Or copy [`mcp.json`](mcp.json) directly into your MCP client config.

### Windsurf (`mcp_config.json`)

Windsurf Cascade expects `serverUrl` for remote Streamable HTTP MCP servers inside `~/.codeium/windsurf/mcp_config.json` (Windows: `%USERPROFILE%\.codeium\windsurf\mcp_config.json`).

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

Save `mcp_config.json` and refresh the MCP panel in Cascade (note: Windsurf enforces a ~100 active-tool cap across enabled servers, so you can also generate a smaller subset with `forth-mcp config --profile wholesale --windsurf`).

### One-Click Install in Claude Directory

All five Forthsuite servers are now live in Anthropic's official Claude Directory (install directly in Claude Web, Desktop, or Claude Code):

| Server | Claude Directory | Also Live On |
| --- | --- | --- |
| **ForthClear (Wholesale & Liquidation)** | [Install Plugin in Claude](https://claude.ai/customize/plugins/id/8abe4b84-51b7-41d6-ba60-6e23ce6ac2aa%40anthropic-plugin-directory?via=directory) | ChatGPT Apps, Meta Muse, Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper, Toolradar |
| **ForthSource Supplier Intel** | [Install in Claude](https://claude.ai/plugins/id/plugin_01GQ3LJuNdkxQtPNXvR48hfk?via=directory) | ChatGPT Apps, Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper, Toolradar |
| **ForthRoute Returns** | [Install in Claude](https://claude.ai/plugins/id/plugin_01VpbCDkRhUUdvs7siAryqzW?via=directory) | Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper, Toolradar |
| **Forthcast Inventory** | [Install in Claude](https://claude.ai/plugins/id/plugin_01DeapRvA6czVkpw7qm3PeYC?via=directory) | ChatGPT Apps, Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper, Toolradar |
| **ForthMatch 3PL Directory** | [Install in Claude](https://claude.ai/plugins/id/plugin_01XUZ9WAfdTZShAFvqXN54Am?via=directory) | Official MCP Registry, `grok-build.directory`, Apify Store, Glama, SealKeeper, Toolradar |

#### Ready-to-Run ForthClear Prompts in Claude

Once you install the [ForthClear Claude Plugin](https://claude.ai/customize/plugins/id/8abe4b84-51b7-41d6-ba60-6e23ce6ac2aa%40anthropic-plugin-directory?via=directory), paste any of these into Claude or Claude Code:

1. **Wholesale buyer deal scout + margin check:**
   > Search ForthClear for US or EU wholesale overstock lots under $15/unit in apparel or consumer goods. Run `simulate_resale_margin` on the top 5 matches against typical Amazon/eBay resale prices, rank them by net margin after fees and shipping, and draft a quote request for the best one.
2. **Seller excess-stock upload (manifest or store URL):**
   > Here is our slow-moving inventory CSV / Shopify collection URL. Use ForthClear (`import_listing_from_url` or `create_listings_from_manifest`) to turn these SKUs into draft B2B wholesale listings at 40% off RRP with clear case MOQs, and show me the drafts before publishing.
3. **Weekly restock and liquidation monitor:**
   > Check ForthClear for new wholesale lots in [your category] listed in the last 7 days, compare unit cost against my target landed price of $[X], and if nothing fits, prepare a `request_inventory_sourcing` brief so verified sellers can pitch stock directly.

- **Grok Build Directory (`grok-build.directory`):** 5/5 Forthsuite servers live (`forthclear`, `forthcast`, `forthroute`, `forthmatch`, `forthsource`)
- **Apify Store (`apify.com/forthsuite`):** 5 Forthsuite Actors + Standby MCP Servers (`forthclear-wholesale-closeouts`, `forthmatch-3pl-directory-matcher`, `forthsource-supplier-verifier`, `shopify-oos-revenue-grader`, `shopify-returns-policy-grader`)

### Forth MCP Directory & Docs Index (Global + EN/ZH)

| Server | Docs | ModelScope (EN/ZH) | LobeHub | Official MCP Registry | ChatGPT Apps / Other |
| --- | --- | --- | --- | --- | --- |
| **ForthClear** | [MCP Docs](https://app.forthclear.io/developers/mcp) | [ModelScope](https://modelscope.cn/mcp/servers/forthsuite/ForthClear) | [LobeHub](https://lobehub.com/mcp/forthclear-mcp) | [`io.forthclear/liquidation`](https://registry.modelcontextprotocol.io/v0/servers?search=io.forthclear/liquidation) | [ChatGPT Apps](https://chatgpt.com/plugins/plugin_asdk_app_6ac29d3f24548191b669ffe5feb8e335), [Glama](https://glama.ai/mcp/connectors/io.forthclear/liquidation), Meta Muse |
| **ForthSource** | [MCP Docs](https://forthsource.io/docs/mcp) | [ModelScope](https://modelscope.cn/mcp/servers/forthsuite/ForthSource) | [LobeHub](https://lobehub.com/mcp/forthsource-mcp) | [`io.forthsource.app/supplier-intel`](https://registry.modelcontextprotocol.io/v0/servers?search=io.forthsource.app/supplier-intel) | [ChatGPT Apps](https://chatgpt.com/plugins/plugin_asdk_app_6b0c3fd6d864819182ecba45f72076ad), [Glama](https://glama.ai/mcp/connectors/io.forthsource.app/supplier-intel), [Coze](https://www.coze.com/store/plugin/7724243445640298501) |
| **ForthMatch** | [MCP Docs](https://forthmatch.io/docs/mcp) | [ModelScope](https://modelscope.cn/mcp/servers/forthsuite/ForthMatch) | [LobeHub](https://lobehub.com/mcp/forthmatch-3pl-directory) | [`io.forthmatch/3pl-directory`](https://registry.modelcontextprotocol.io/v0/servers?search=io.forthmatch/3pl-directory) | [Glama](https://glama.ai/mcp/connectors/io.forthmatch/3pl-directory) |
| **Forthcast** | [MCP Docs](https://www.forthcast.io/docs/mcp) | [ModelScope](https://modelscope.cn/mcp/servers/forthsuite/Forthcast) | [LobeHub](https://lobehub.com/mcp/forthcast-inventory) | [`io.forthcast/inventory`](https://registry.modelcontextprotocol.io/v0/servers?search=io.forthcast/inventory) | [ChatGPT Apps](https://chatgpt.com/plugins/plugin_asdk_app_6ac509c610c481918185c9abf265eca5), [Glama](https://glama.ai/mcp/connectors/io.forthcast/inventory) |
| **ForthRoute** | [MCP Docs](https://forthroute.io/docs/mcp) | [ModelScope](https://modelscope.cn/mcp/servers/forthsuite/ForthRoute) | [LobeHub](https://lobehub.com/mcp/forthroute-mcp) | [`io.forthroute/returns`](https://registry.modelcontextprotocol.io/v0/servers?search=io.forthroute/returns) | [Glama](https://glama.ai/mcp/connectors/io.forthroute/returns) |

All five servers are also published under the [ModelScope `@forthsuite` profile](https://modelscope.cn/profile/forthsuite) (syncing into Kimi Playground and Cherry Studio) and listed on [Glama MCP](https://glama.ai/mcp/servers?query=forth).

### One-Click Install in AWS Kiro

| Server | One-Click Install |
| --- | --- |
| **ForthClear** | [Add ForthClear to Kiro](https://kiro.dev/launch/mcp/add?name=forthclear&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthclear.io%2Fmcp%22%7D) |
| **Forthcast Inventory** | [Add Forthcast to Kiro](https://kiro.dev/launch/mcp/add?name=forthcast&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthcast.io%2Fmcp%22%7D) |
| **ForthRoute Returns** | [Add ForthRoute to Kiro](https://kiro.dev/launch/mcp/add?name=forthroute&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthroute.io%2Fmcp%22%7D) |
| **ForthMatch 3PL Directory** | [Add ForthMatch to Kiro](https://kiro.dev/launch/mcp/add?name=forthmatch&config=%7B%22url%22%3A%22https%3A%2F%2Fforthmatch.io%2Fmcp%22%7D) |
| **ForthSource Supplier Intel** | [Add ForthSource to Kiro](https://kiro.dev/launch/mcp/add?name=forthsource&config=%7B%22url%22%3A%22https%3A%2F%2Fapp.forthsource.io%2Fmcp%22%7D) |

## Privacy Policy & Support

- **ForthClear:** [Privacy Policy](https://forthclear.io/privacy-policy) | Support: `info@forthclear.io` ([Contact](https://forthclear.io/contact))
- **Forthcast Inventory:** [Privacy Policy](https://www.forthcast.io/privacy-policy) | Support: `info@forthcast.io`
- **ForthRoute Returns:** [Privacy Policy](https://forthroute.io/privacy-policy) | Support: `returns@forthroute.io`
- **ForthMatch 3PL Directory:** [Privacy Policy](https://forthmatch.io/privacy-policy) | Support: `info@forthmatch.io`
- **ForthSource Supplier Intel:** [Privacy Policy](https://forthsource.io/privacy-policy) | Support: `info@forthsource.io`

## Run on a Schedule (Daily or Weekly Autopilot)

Each playbook works best as a scheduled task in Claude, ChatGPT Tasks, Meta Muse, or a cron job running `forth-mcp`:

- **Daily wholesale scout (ForthClear):** `"Every morning at 9am, search ForthClear for new US-shipped electronics, LED lighting, or home goods bulk lots under $2,000, estimate resale margin, and list any strong matches."`
- **Monday inventory brief (Forthcast):** `"Every Monday at 8am, check my Forthcast inventory overview, urgent reorder quantities, overdue purchase orders, and any dead stock that should be cleared."`
- **Daily returns triage (ForthRoute):** `"Every weekday at 9am, check awaiting ForthRoute returns, diagnose any failed prepaid labels, and list recommended approvals or declines for my confirmation."`

## Safety & Human-in-the-Loop

All skills are read-first by default. They prepare concrete numbers, tables, and draft actions, and ask the operator for explicit approval before submitting quotes, approving or declining returns, or publishing listings.

## License

MIT
