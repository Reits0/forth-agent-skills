# Make + Claude Cowork Blueprint: Daily Wholesale Overstock Alert

Run ForthClear's live remote MCP endpoint (`https://app.forthclear.io/mcp`) inside Make (`make.com`) on a weekday schedule or trigger it from Claude Cowork via Make's official MCP integration (`integromat/make-skills`, registry id `com.make/mcp-server`).

## Claude Cowork / Claude Code Setup

- **Claude Cowork:** `Customize -> Plugins -> Add marketplace -> integromat/make-skills`
- **Claude Code:**
  ```bash
  claude mcp add --transport http make https://mcp.make.com/claude
  ```

## Scenario Architecture

1. **Trigger:** Schedule (`Every weekday at 08:30`) or Custom Webhook triggered by Claude Cowork.
2. **Module 1 (HTTP -> Make a request):** Send a Streamable HTTP JSON-RPC 2.0 `POST` to `https://app.forthclear.io/mcp`:
   - Headers:
     - `Content-Type: application/json`
     - `Accept: application/json, text/event-stream`
     - `MCP-Protocol-Version: 2025-11-25`
   - JSON Body (verified against live `search_inventory` schema):
     ```json
     {
       "jsonrpc": "2.0",
       "id": 1,
       "method": "tools/call",
       "params": {
         "name": "search_inventory",
         "arguments": {
           "query": "{{1.category_or_keyword}}",
           "max_price": 2500,
           "ship_from": "US",
           "limit": 5
         }
       }
     }
     ```
3. **Module 2 (Parse JSON + Iterator):** Iterate `result.structuredContent.products[]`. Live response fields include:
   - `name`
   - `unit_price_display` / `price_usd`
   - `quantity_available`
   - `min_order_quantity` (`moq`) and `min_order_price_display`
   - `ship_from_country`
   - `instant_checkout_eligible`
   - `url` and `quote_url`
4. **Module 3 (Slack or Email Digest):** Post matched wholesale lots with direct `url` / `quote_url` links (`?utm_source=make_mcp`) so buyers review and act in one click.

See [`forthclear-daily-overstock-alert.json`](forthclear-daily-overstock-alert.json) for the structured request and field-mapping config.
