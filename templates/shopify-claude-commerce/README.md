# Shopify + ForthClear Side-by-Side Remote MCP Example

Pair [`@shopify/dev-mcp`](https://github.com/Shopify/claude-for-commerce-examples) with ForthClear's live remote MCP (`https://app.forthclear.io/mcp`) in Claude Code or Claude Desktop so Shopify merchants can spot slow-moving SKUs and turn excess stock into structured B2B wholesale clearance drafts without leaving Claude.

## Setup

Copy [`.mcp.json`](.mcp.json) into your project root alongside your Shopify commerce agent setup (`Shopify/claude-for-commerce-examples` is a read-only reference repo, so keep this side-by-side config in your merchant workspace).

## Example Merchant Workflow Prompt

```text
1. Identify my top 10 slow-moving Shopify SKUs with over 120 days of inventory cover and at least 50 units on hand.
2. Call ForthClear get_pricing_recommendation for each SKU to estimate B2B wholesale clearance recovery value.
3. Check comparable active wholesale lots on ForthClear using search_inventory.
4. Prepare draft lot specs (quantity, case MOQ, unit price, condition) for my top 3 excess SKUs and wait for my approval before calling create_listing.
```

## Notes

- Public catalog search (`search_inventory`) and wholesale pricing estimation (`get_pricing_recommendation`) require zero API key.
- Seller publishing (`create_listing`, `create_listings_from_manifest`, `import_listing_from_url`) uses ForthClear OAuth 2.1 or a scoped API key and waits for explicit operator confirmation before going live.
