---
name: lapsed-vip-postcard-winback
description: Identify lapsed high-value Shopify customers, model a postcard winback campaign ROI and proof using TouchDrop B2B alongside Forthcast inventory context, or design single personal VIP thank-you postcards via TouchDrop B2C.
---

# Lapsed VIP Postcard Winback

Use this skill when a Shopify or D2C brand wants to win back lapsed customers with postcards that stay visible on the kitchen counter instead of getting buried in an inbox, or send one-off personal VIP thank-you postcards.

## Required MCP Servers
- `touchdrop-b2b` (`https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2b`) for batch winback ROI, branded proofs, and campaign briefs.
- Optional: `touchdrop-b2c` (`https://touchdrop-studio-v3-829732776334.us-central1.run.app/mcp/b2c`) for single personal VIP thank-you, birthday, or welcome postcards.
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

## Single-Card VIP Notes & Personal Postcards (`touchdrop-b2c`)

When a founder wants to send an individual thank-you, birthday, or milestone postcard to a top VIP customer (or a small 5-pack) instead of a full segment campaign:
1. Call `estimate_postcard_delivery` on `touchdrop-b2c` with `destination_country` (`US`, `UK`, `NL`, `EU`, `AU`) to confirm flat print + domestic postage pricing and delivery window.
2. Call `design_postcard` on `touchdrop-b2c` with `occasion`, `recipient_name`, optional `message`, `sender_name`, `style`, and `handwritten_back: true` to generate a live proof (`draft_id` + preview link). Pass `revise_draft_id` to tweak wording or layout at zero cost.
3. Only after the user explicitly approves the proof and provides the recipient's postal address, call `create_postcard_checkout` to return a Stripe checkout link (never charge or mail without the user completing checkout).

## Schedule Monthly Winback Review

Start a campaign on [TouchDrop](https://touchdrop.co/?utm_source=github&utm_medium=forth_agent_skills&utm_campaign=lapsed_vip_winback) or schedule a monthly prompt on the 1st of each month:

> Check hero-SKU stock cover in Forthcast, model TouchDrop postcard winback ROI for our 90-day lapsed VIP segment, and generate a sample proof for my review before mailing.
