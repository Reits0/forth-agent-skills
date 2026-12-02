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
   - Ask for (or infer from the user's brief) the target country (AU, US, UK, EU), audience size of lapsed buyers (typically 60 to 180 days since last order), average order value, and gross margin.
   - Use the TouchDrop B2B ROI calculator tool to estimate total print-and-postage cost, break-even conversion rate, and projected net return.

3. **Generate a sample postcard concept**
   - Use the TouchDrop B2B preview tool with the brand's storefront URL or hero product details to produce a proof link and offer copy (short headline, single clear discount or QR incentive, no clutter).

4. **Output format**
   - Present a short brief with:
     - Recommended audience segment (for example: 2+ order buyers quiet for 90+ days).
     - Budget, per-card cost, break-even orders, and projected ROAS.
     - Direct preview link for the brand owner to review.
   - Never launch or mail a live batch automatically; always require explicit approval of the proof and spend cap.
