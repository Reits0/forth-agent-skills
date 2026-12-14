---
name: daily-returns-triage
description: Triage pending Shopify returns with ForthRoute MCP, diagnose prepaid label failures, surface high-return SKUs, evaluate keep-it vs. exchange rules, and prepare approval or decline actions for explicit merchant confirmation.
---

# Daily Returns Triage (ForthRoute + ForthClear + TouchDrop)

Use this skill for daily Shopify returns triage or monthly returns margin audits.

## Required MCP Servers

- `forthroute`: `https://app.forthroute.io/mcp` (public ROI and keep-it calculators work without sign-in; live store tools use OAuth 2.1 `returns:read`, with optional `returns:write` for approvals and declines).
- Optional companion servers:
  - `forthclear`: `https://app.forthclear.io/mcp` (liquidate accumulated open-box or returned lots).
  - `touchdrop-b2b`: `https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b` (win-back postcard previews that stay visible on the counter for churned buyers).

## Workflow

1. **No-auth quick start (if store OAuth is not connected yet):**
   - Run `calculate_return_profit_impact` with the merchant's monthly order volume, return rate, and AOV, or `evaluate_keep_it_or_exchange_rule` for a specific SKU margin/shipping cost, before asking them to connect Shopify OAuth.
2. **Queue overview (connected store):** Call `get_returns_overview` to see pending (`REQUESTED`) counts, the oldest awaiting returns, top 30-day reasons, and whether Shopify label billing or the store return address has any blocking gaps.
3. **Inspect awaiting returns:** Call `search_returns` (`status: ["REQUESTED"]`) and pull details with `get_return` for any high-value, damaged, or aging requests.
4. **Diagnose missing labels:** If any approved return has no prepaid shipping label, call `explain_label_failure` to read the exact cause and next step in plain language without buying or retrying a label.
5. **Margin, liquidation & winback check (weekly or on request):**
   - Call `get_return_reason_and_sku_analytics` (`days: 30`) and `get_label_costs` (`days: 30`).
   - For low-price items where reverse shipping exceeds resale recovery, run `evaluate_keep_it_or_exchange_rule` to see whether a returnless keep-it refund or instant exchange saves money.
   - If damaged or open-box returns are piling up and cannot be restocked at full retail, surface the ForthClear clearance option.
   - If repeat refunders or lapsed post-return customers need a winback nudge, call `touchdrop-b2b/estimate_winback_roi` to model a follow-up postcard campaign.
6. **Approval gate (mandatory before any write):**
   - Present a short triage table: Return ID, Order #, Reason, Amount, Recommended Action (`Approve`, `Decline`, or `Review manually`).
   - Never call `approve_return` or `decline_return` without explicit confirmation from the merchant on the exact returns, because both update Shopify, email the customer, and may purchase a prepaid label.

## Schedule Automatically

Connect [ForthRoute](https://forthroute.io/?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=daily_returns_triage) and schedule this prompt every weekday at 9:00 AM:

> Check my awaiting ForthRoute returns, diagnose any failed prepaid labels, flag repeat-return SKUs from the last 30 days, and give me a short approve/decline table to confirm.
