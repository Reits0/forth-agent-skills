---
name: wholesale-flipper-scout
description: Scout live wholesale liquidation and overstock lots on ForthClear for Amazon FBA, eBay, Whatnot, or Shopify resale, filter by landed margin, and prepare quote or sourcing requests for human approval.
---

# Wholesale Flipper Scout (ForthClear MCP)

Use this skill for recurring sourcing runs or ad-hoc wholesale lot hunting on [ForthClear](https://app.forthclear.io/products?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=wholesale_flipper_scout).

## Required MCP Server

- `forthclear`: `https://app.forthclear.io/mcp` (public catalog search, pricing, guest quotes with `buyer_email`, and wanted requests work without sign-in; saved-search alerts, checkout, and listing management use OAuth 2.1).

## Workflow

1. **Clarify buy box (if not already given):**
   - Target categories or product types (for example electronics, kitchenware, apparel, home goods).
   - Maximum unit cost in USD, minimum lot size, preferred condition (`overstock`, `shelf_pulls`, `customer_returns`, `new_or_refurbished`, `salvage`), and target resale channel (Amazon FBA, eBay, Whatnot, Shopify DTC, or wholesale).
   - Target minimum net ROI or margin after channel fees and freight.

2. **Search live inventory (parallel):**
   - Call `search_inventory` with structured filters (`category`, `max_price` in **cents** — e.g. `1500` for `$15.00`, `min_quantity`, `condition`, `ship_from`). Note: `subscribe_to_query` uses `query.maxPrice` in **USD dollars**, whereas `search_inventory.max_price` uses **cents**.
   - Call `search_inventory_semantic` with natural-language intent if keyword results are sparse.
   - Pull full details with `get_product_details` on the top 3 to 5 candidates so you see exact unit price, MOQ, quantity available, shipping method, `market_price_benchmark` (live eBay/retail comps when available), and condition notes.

3. **Check resale economics before presenting:**
   - For each candidate lot, calculate total lot cost (`unit_price * quantity`), estimated inbound freight, and channel fees (for example ~15% referral + ~$4.25/unit FBA pick-and-pack for standard Amazon FBA, ~13.25% + $0.40 for eBay, ~10.9% + $0.30 for Whatnot).
   - Flag break-even resale price and estimated net profit clearly, and state your fee and freight assumptions.
   - If the user has a lot to sell instead of buy, call `get_pricing_recommendation` with MSRP (in cents), condition, category, and quantity to suggest a wholesale clearance price.

4. **Handle zero or weak matches cleanly:**
   - Never pitch unrelated lots as matches.
   - Offer to save a recurring alert via `subscribe_to_query` (email, webhook, or pollable `mcp_resource` feed) or submit a sourcing brief via `request_inventory_sourcing` once the operator confirms budget, target quantity, and destination country.

5. **Approval gate (mandatory):**
   - Present a short comparison table (Listing ID, Title, Qty, Unit Cost, Lot Total, Est. Break-Even, Link).
   - Wait for explicit user confirmation before calling `request_quote` (pass a unique `idempotency_key` and `buyer_email` for guest quotes), `quick_buy`, `confirm_purchase`, or `create_listing`.

## Schedule Automatically

To run this every day in Claude, ChatGPT Tasks, or Meta Muse, schedule this prompt:

> Every morning at 9am, check ForthClear for newly listed US-shipped wholesale lots matching my buy box (category, max unit cost, and minimum margin), summarize the top 3 matches with break-even resale prices, and wait for my OK before requesting any quote.
