---
name: weekly-inventory-liquidation-autopilot
description: Run a weekly Shopify inventory brief using Forthcast MCP to flag urgent stockouts, size purchase orders, spot overdue suppliers (with ForthSource backup options), and turn excess or dead stock into ForthClear clearance lots.
---

# Weekly Inventory & Liquidation Autopilot (Forthcast + ForthClear + ForthSource)

Use this skill on a weekly schedule (for example Monday 8:00 AM) or whenever a Shopify merchant asks for an inventory checkup, buying plan, or cash-recovery audit.

## Required MCP Servers

- `forthcast`: `https://app.forthcast.io/mcp` (public calculators work without sign-in; live store tools require OAuth `inventory:read`).
- Optional sister servers operated by Forthcast, LLC:
  - `forthclear`: `https://app.forthclear.io/mcp` (wholesale clearance pricing and listings).
  - `forthsource`: `https://app.forthsource.io/mcp` (backup supplier lookup and landed-cost comparison).

## Workflow

### If the merchant has a connected Forthcast store
1. **Executive snapshot:** Call `get_inventory_overview` to get urgency counts (`critical`, `warning`, `on_track`, `excess`, `no_demand`), valuation, and active/draft PO counts.
2. **Urgent reorders:** Call `get_reorder_recommendations` (`priority: "critical"`, then `"warning"` if budget remains). Note MOQ, case pack, open PO coverage, and estimated line costs.
   - If the merchant gives a fixed cash cap (for example $10,000), rank critical SKUs first and keep total allocated spend strictly inside the budget while respecting whole case packs and MOQs.
3. **Purchase orders and supplier reliability:** Call `list_purchase_orders` (`status: "open"`) and `get_supplier_performance`.
   - Flag any overdue POs or suppliers below 85% on-time delivery.
   - When a supplier is consistently late, offer to research backup factories or compare landed quotes using `forthsource`.
4. **Trapped capital recovery (excess and dead stock):** If `excess` or `no_demand` counts are above zero, call `find_inventory_items` (`urgency: "no-demand"` and `"excess"`).
   - Quantify units available and offer to price wholesale clearance lots or import directly from their Shopify store URL into `forthclear` (disclosing that ForthClear is operated by Forthcast, LLC).

### If no store is connected yet (CSV or pasted numbers)
1. Call `score_inventory_health` with the pasted SKU rows (`sku`, `on_hand`, `demand_per_day` or `demand_per_month`, optional `on_order`, `lead_time_days`, `unit_cost`).
2. For single-SKU questions, use `calculate_reorder_point`, `calculate_order_quantity`, or `forecast_demand_series`.

## Output Format

Deliver a concise brief with four sections:
1. **Order Now** (SKU, units left, recommended qty, est. cost, Forthcast PO link)
2. **Watch / Overdue POs** (PO number, supplier, expected date, on-time rate)
3. **Excess & Dead Stock** (SKUs trapping capital + indicative clearance option on ForthClear)
4. **Assumptions & Next Actions** (remember Forthcast MCP is read-only; never claim a PO was created).

## Schedule Automatically

Install [Forthcast on Shopify](https://www.forthcast.io/?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=weekly_inventory_autopilot) and schedule this prompt every Monday at 8:00 AM:

> Run my weekly Forthcast inventory brief: list critical SKUs to reorder within my budget, flag any overdue purchase orders or suppliers under 85% on-time delivery, and show excess or dead-stock SKUs we can liquidate on ForthClear.
