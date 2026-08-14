# Purelane — Shopify Dawn Migration: Build Notes

## Overview
This document details the architectural decisions, technical refinements, and performance optimizations made during the migration of the single-file `purelane-homepage.html` prototype into production-grade Shopify Dawn sections.

---

## 1. Key Issues Flagged in Original Prototype

### CSS & Design Tokens
* **Dual `:root` Palettes**: The prototype contained two conflicting color schemes (V1 dark palette and V2 light palette override). In production, shipped **V2 Light Palette only** and completely removed the dead V1 dark CSS to prevent bloat and unexpected cascade overrides.
* **`backdrop-filter` Overuse**: Heavy use of `backdrop-filter: blur(...)` across multiple scrollable cards caused GPU paint bottlenecks during scrolling. Replaced with optimized opaque glass gradients (`var(--g-bg)`).
* **Hardcoded Base64 SVGs**: Product images were embedded as hardcoded base64 SVGs inside CSS custom properties (`--p-kitchen`, `--p-tap`, etc.). Replaced with native Shopify product images pulled via Liquid (`product.featured_image`).

### HTML / Liquid Syntax
* **Duplicate SVG IDs**: Inline SVGs repeated static IDs (`id="g"`, `id="wf"`, `id="wf2"`, `id="cg"`), causing invalid HTML and filter conflicts when sections were duplicated. Resolved by namespacing all SVG filter and gradient IDs using `section.id` (e.g., `id="wf-{{ section.id }}"`).
* **Hardcoded Content & Currency**: All prices (`₹200`, `₹299`), titles, and discount tags were hardcoded in HTML. Replaced with `product.price | money` formatting and merchant-editable schema settings.
* **Non-Functional CTAs**: Add-to-cart buttons were plain `<button>` elements without forms. Wrapped in semantic `<form action="/cart/add" method="post">` forms with variant ID hidden inputs.

### JavaScript & Animation Controller
* **Global Namespace Pollution**: Script block directly modified DOM attributes on window scroll. Refactored into a namespaced IIFE module (`Purelane`) with encapsulated sub-modules (`Scene`, `Reveal`, `HeroCarousel`, `Rotator`).
* **Theme Editor Lifecycle Breaks**: Dynamically reordering or adding sections in Shopify's visual customizer broke scroll observers and carousel state. Added event listeners for `shopify:section:load`, `shopify:section:reorder`, `shopify:block:select`, and `shopify:block:deselect`.
* **Accessibility & Reduced Motion**: Added `prefers-reduced-motion: reduce` checks to pause auto-advancing carousels and disable CSS reveal blurs/transforms for users with motion sensitivities.

---

## 2. Changes Made & Technical Rationale

1. **Modular Architecture**: Split prototype into 5 independent Liquid sections (`hero`, `product-grid`, `combos`, `bundles`, `reviews-rail`) and 4 shared snippets (`product-card`, `combo-card`, `bundle-tier`, `review-card`).
2. **Shopify Data Binding**: Loop over native Shopify collections using `{% for product in collection.products %}` with support for edge cases (sold out status, missing featured images, long titles via CSS line clamping).
3. **Metafield Integration**: Created `metafields.json` defining `custom.review_rating`, `custom.review_count`, and `custom.pill_label_override` to seamlessly surface rating stars and custom product pills.
4. **Performance & Asset Loading**: Moved base styles to `assets/purelane-base.css` and deferred script loading (`purelane-animations.js`) in `layout/theme.liquid`. Image tags feature explicit `width`, `height`, `loading="lazy"`, and `decoding="async"`.

---

## 3. What We Would Do With More Time

* **Third-Party Review App Integration**: Connect `reviews-rail` directly to Judge.me / Okendo API metafields for dynamic review synchronization.
* **Interactive Bundle Builder**: Transform the static bundle tiers into an interactive cart builder where customers can pick specific product variants per tier.
* **CI/CD & Theme Check**: Implement GitHub Actions pipeline running `@shopify/theme-check` and automated deployments via Shopify CLI.
