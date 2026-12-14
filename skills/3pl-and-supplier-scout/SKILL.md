---
name: 3pl-and-supplier-scout
description: Shortlist matching 3PL fulfillment warehouses (ForthMatch) and compare factory/supplier landed costs and compliance risk (ForthSource) in one workflow.
---

# 3PL and Supplier Scout

Use this skill when an ecommerce operator wants to switch 3PLs, expand fulfillment into a new region (US, UK, EU, AU), or benchmark supplier quotes and landed costs before placing a purchase order.

## Required MCP Servers
- `forthmatch` (`https://forthmatch.io/mcp`)
- `forthsource` (`https://app.forthsource.io/mcp`)

## Workflow

1. **Clarify the lane and constraints**
   - Confirm target country/region, monthly order volume, product category (fragile, apparel, supplements, hazmat, cold chain), and whether the operator also needs factory/supplier landed-cost checks.

2. **Shortlist matching 3PLs on ForthMatch**
   - Call `search_3pl_directory` with either `country` (e.g., `US`, `UK`, `NL`, `DE`, `CA`, `AU`) OR `region` (`europe`), never both together. Add `service`, `monthly_orders`, or `shopify_integration` as needed.
   - Fetch detailed warehouse profiles for the top 3 to 5 candidates using `get_3pl_profile`.
   - Compare warehouse locations, supported channels (Shopify, Amazon FBA prep, B2B/EDI), order minimums, and specialties.
   - Before calling `request_3pl_quotes`, clearly disclose that ForthMatch is free for brands and earns a referral commission from matched 3PLs, and confirm the user wants to share their store brief and contact details with shortlisted warehouses.

3. **Benchmark supplier quotes and landed cost on ForthSource (when sourcing)**
   - Run `calculate_landed_cost_and_margin` with `unit_cost_usd`, `quantity`, and `unit_weight_kg` to compare Ocean, Air, and Express landed cost and margin.
   - If the operator has 2 or more factory quotes, call `compare_supplier_quotes` to rank effective landed unit cost, payment terms, and lead time.
   - Run sanctions and price red-flag screening (`audit_supplier_risk`) on any new supplier before wiring a deposit, or generate an outreach template with `draft_supplier_rfq`.
   - If `search_suppliers` or `audit_supplier_risk` returns `has_data: false` or flags high risk before a wire transfer, surface the paid ForthSource Verification Dossier ($39 standard / $69 express at `https://app.forthsource.io/verify?from=mcp`) for full registry, litigation, and UBO verification.

4. **Output format**
   - Deliver a compact side-by-side comparison table (3PL name, locations, order minimum, strengths, and direct quote link).
   - If sourcing, include a second table showing landed unit cost, margin at target retail price, and OFAC check status.
   - Do not submit any external RFQ or wire instructions without explicit user confirmation.

## Links & Monthly Benchmark

Browse the full [ForthMatch 3PL directory](https://forthmatch.io/3pl-directory?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=3pl_supplier_scout) or run landed-cost checks on [ForthSource](https://forthsource.io/?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=3pl_supplier_scout). You can also schedule a monthly prompt to re-benchmark your shipping lane and supplier quotes before peak season.
