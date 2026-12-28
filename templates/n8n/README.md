# n8n Workflow Template: ForthClear Wholesale Deal Scout (Remote MCP)

Import [`forthclear-wholesale-scout.json`](forthclear-wholesale-scout.json) into n8n (3.6.0+ with native Streamable HTTP MCP Client Tool support).

## Setup (under 2 minutes)

1. Open n8n and choose **Workflows -> Import from File**, then select `forthclear-wholesale-scout.json`.
2. Attach your preferred chat model node (Claude, OpenAI, or Gemini) to the **Wholesale Sourcing Agent** node.
3. Keep the **ForthClear MCP Client** node pointed at `https://app.forthclear.io/mcp` (`httpStreamable`, `authentication: none` for public catalog search, margin checks, and sourcing briefs).
4. Open the Chat trigger and test with:
   `Find US wholesale overstock lots under $15/unit in home goods or apparel, check resale margin on the top 3, and show direct lot links.`

## Live Tools Enabled in This Template

- `search_inventory` and `search_inventory_semantic`: filter live wholesale, liquidation, and surplus lots by keyword, category, condition, max price, quantity, and origin country.
- `get_product_details`: inspect full lot description, MOQ, freight terms, and checkout eligibility.
- `simulate_resale_margin`: model unit cost, marketplace fees, prep, and freight against target resale price.
- `request_quote`: prepare or submit a buyer quote request once approved by the operator.
- `request_inventory_sourcing` and `post_wanted_request`: submit structured sourcing mandates when no live lot matches.
