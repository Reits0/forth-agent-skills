---
name: lapsed-vip-postcard-winback
description: Identify lapsed high-value Shopify customers and model a postcard winback campaign ROI and proof using TouchDrop B2B alongside Forthcast inventory context.
---

# Lapsed VIP Postcard Winback

Use this skill when a Shopify or D2C brand wants to win back lapsed customers with postcards that stay visible on the kitchen counter instead of getting buried in an inbox.

## Required MCP Servers
- `touchdrop-b2b` (`https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b`)
- Optional: `forthcast` (`https://app.forthcast.io/mcp`) to confirm hero SKUs are actually in stock before promoting them.

## Workflow

1. **Check stock before promoting a product (optional)**
   - If `forthcast` is connected, verify that the brand's hero SKUs have at least 30 days of inventory cover so the winback offer does not drive traffic to an out-of-stock product.

2. **Model postcard campaign ROI on TouchDrop**
   - Ask for (or infer from the user's brief) the target market (`AU`, `US`, `UK`, `NL`), audience size of lapsed buyers (`lapsed_customers`, typically 60 to 180 days since last order), and `average_order_value`. (Only `US`, `AU`, `UK`, and `NL` are supported by `estimate_winback_roi`.)
   - Call `estimate_winback_roi` on `touchdrop-b2b` to estimate Starter/Growth/Scale send costs, break-even conversion rate, and projected net return.

3. **Generate a sample postcard concept and campaign brief**
   - Call `preview_brand_postcard` with `store_url` to generate a press-exact 300 DPI proof link.
   - Call `draft_winback_campaign` with `store_url`, `target_segment_size`, and `market` to build the concrete Klaviyo, Omnisend, or CSV launch brief (short headline, single clear offer or QR incentive, suppression window).

4. **Output format**
   - Present a short brief with:
     - Recommended audience segment (for example: 2+ order buyers quiet for 90+ days).
     - Budget, per-card cost, break-even orders, and projected ROAS.
     - Direct preview link for the brand owner to review.
   - Never launch or mail a live batch automatically; always require explicit approval of the proof and spend cap.

## Schedule Monthly Winback Review

Start a campaign on [TouchDrop](https://touchdrop.co/?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=lapsed_vip_winback) or schedule a monthly prompt on the 1st of each month:

> Check hero-SKU stock cover in Forthcast, model TouchDrop postcard winback ROI for our 90-day lapsed VIP segment, and generate a sample proof for my review before mailing.
