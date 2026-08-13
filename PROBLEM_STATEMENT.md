# Purelane — Shopify Section Migration
## Problem Statement

---

## Context

**Purelane** is a plant-based homecare brand (kitchen, laundry, bathroom, hands) targeting the Indian D2C market. A designer has shipped `purelane-homepage.html` — a **1,717-line, single-file prototype** built for visual sign-off, not for production. It works in a browser but is completely unusable as-is inside Shopify's theme system.

Your job is to **migrate this prototype into Shopify's Dawn theme** as production-grade, merchant-editable sections — without changing how the page looks or feels.

---

## What the Prototype Contains (and its Problems)

| What exists in the file | Why it's not production-ready |
|---|---|
| All CSS in two `<style>` blocks (one dark V1 palette, one light V2 override) inside `<head>` | Shopify sections can't carry page-level `<style>` blocks; CSS must live in section stylesheet files |
| Product images are **base64-encoded SVGs stored as CSS custom properties** (12+ products, `--p-kitchen`, `--p-tap`, etc.) | These must become real Shopify product images, fetched via Liquid from the `product` object |
| All copy (prices `₹200`, `₹299`, discount `33% off`, review counts `237 reviews`, badge text) is **hardcoded HTML** | Every merchant-editable value must be a Shopify section `schema` setting or come from Shopify metafields / product data |
| The animated background (water cinematic SVGs, bubble animations, scene colour transitions) is a single fixed `<div class="scenes">` tied to a scroll-driven JS controller | Must survive the theme editor: adding/removing sections must not break the animation state machine |
| Hero product stage is a JS-driven 3-slide carousel (`.hslide`) cycling through 1, 2, or 3 product combos with price tags | Each slide and its price/saving labels must be editable by the merchant without touching code |
| Best-selling combos section is a horizontal scroll rail (`.comborail`) with 5 hardcoded combo cards | Each combo card (products shown, title, price, saving, CTA) must be driven by Shopify data |
| Bundles section shows 3 tier cards (2, 3, 5 products) with flat prices and feature lists | Tier count, price, features must be schema settings; product thumbnails must pull from real Shopify products |
| Shop / product grid (`.shelf`) has 4 hardcoded product cards + 4 more with inline SVG illustrations | Cards must iterate over a real Shopify collection via `{% for product in collection.products %}` |
| Reviews marquee (`.revrail`) has 5 reviews duplicated to 10 for infinite scroll; aggregate stats (`4.8`, `8,000+ reviews`) are hardcoded | Must be merchant-editable via section settings; ideally wired to a third-party review metafield schema |
| Sticky mobile CTA bar, nav pill, ticker strip, side progress rail — all hardcoded | Each text node must be a section/global setting |
| JavaScript (scroll observer, scene switcher, hero carousel, product rotator, IntersectionObserver reveal) lives in a `<script>` at the bottom of the HTML | Must be moved to section-scoped `<script>` tags or a theme asset JS file, with no global namespace collisions |
| Two full CSS palette sets (dark + light) exist as separate `:root` overrides | Only the light (V2) palette should ship; dead dark-mode CSS must be removed, not just overridden |
| Duplicate gradient IDs in inline SVGs (`id="g"`, `id="cg"`, `id="wf"`, `id="wf2"`) appear in multiple SVG elements on the same page | Duplicate IDs are invalid HTML and cause rendering bugs — each SVG's `id` must be namespaced |

---

## The Five Sections You Must Build

| # | Section name | Shopify file | Key Shopify data wiring |
|---|---|---|---|
| 01 | **Hero** | `sections/hero.liquid` | Heading, subheading, CTA labels/URLs → schema settings; each hero slide's product(s) and price tag → product picker settings or metafields |
| 02 | **Shop / product grid** | `sections/product-grid.liquid` | Must loop `collection.products`; pill label (Best seller / New / Top rated) → product tag or metafield; price, compare-at price, review count → native Shopify product fields |
| 03 | **Best-selling combos** | `sections/combos.liquid` | Each combo card is a `blocks` entry in schema; combo title, save label, price, CTA → block settings; product images in the stack → block-level product pickers |
| 04 | **Bundles** | `sections/bundles.liquid` | Each tier (Starter / Most popular / Whole home) is a block; quantity, price, compare-at, feature list items, CTA → block settings; product thumbnails → block product pickers |
| 05 | **Reviews rail** | `sections/reviews-rail.liquid` | Each review card is a block; aggregate score and count → section settings; infinite marquee animation must survive theme editor reorder |

---

## Setup Requirements

- A **Shopify Partner account** and a **development store**, both free, running a clean install of **Dawn** (Shopify's default theme)
- Build on stock Dawn — not a premium theme — so the output reflects your work, not somebody else's section framework
- Seed the store with **at least 8 products** that suit the brand, including:
  - One **sold out** product
  - One with **no image**
  - One with a **very long title**

---

## Quality Bar (Non-negotiable)

| Criterion | What it means in practice |
|---|---|
| **Pixel-accurate** | Output matches the prototype layout, spacing, typography and colour at every viewport from 375 px up |
| **Merchant-editable** | No copy, price, product reference or image is hardcoded — everything a marketing team would touch is a schema setting |
| **Real Shopify data** | Products, prices and images come from the Shopify platform via Liquid, not hardcoded variables |
| **Reusable** | Card/combo/tier components use shared snippet patterns — not duplicated markup |
| **Survives the theme editor** | Adding, removing, reordering and reconfiguring sections (including the animated background) must never break anything |
| **Fast** | No render-blocking resources; CSS delivered via `{{ 'section-name.css' \| asset_url \| stylesheet_tag }}`; JS deferred; no backdrop-filter on paint-critical elements |
| **Accessible** | Keyboard navigable, visible focus states, `prefers-reduced-motion` respected (animations already have a media query in the prototype — keep it) |
| **Clean and reviewable** | Commit history shows section-by-section progress; Liquid, CSS and JS are in separate files per Dawn convention |

> **The design is the spec. The code is not.**
> Reproduce the visual output exactly. But where the underlying HTML or CSS is wrong for production — semantics, accessibility, performance, breakpoint logic — fix it and note what you changed. Rebuilding it to look how you'd have designed it is an automatic no.

---

## Deliverables

| # | What to send |
|---|---|
| 01 | **Dev store URL and password** |
| 02 | **GitHub repo** with commit history intact |
| 03 | **Any metafield or metaobject definitions** you created (exported JSON) |
| 04 | **Short build notes** — what you flagged in the original file, what you changed and why, what you'd do with more time |
| 05 | **Short AI workflow notes** — what you delegated, where it failed, what you'd systematise across 20 more projects like this |

---

## Key Technical Flags in the Source File

### CSS Issues
- **Two conflicting `:root` blocks** — V1 (dark, lines 13–33) and V2 (light, lines 641–656). Only V2 ships. V1 CSS must be deleted, not hidden.
- **`backdrop-filter` on every glass card** — causes severe GPU paint cost at scroll. Reduce or scope to above-the-fold only.
- **`will-change: transform`** on animated water layers — correct, but must be removed from static elements.

### HTML / Liquid Issues
- **Duplicate SVG `id` attributes** — `id="g"`, `id="wf"`, `id="wf2"`, `id="cg"` repeat across multiple inline SVGs on the same page. Each must be scoped with a unique section/block ID prefix (e.g. `id="wf-{{ section.id }}"`).
- **`<button>` used for nav items** — semantic issue; use `<a>` or `<button type="button">` correctly.
- **`aria-hidden="true"` on decorative product images** — correct pattern; preserve it.

### JavaScript Issues
- **Scroll scene controller** mutates a fixed `div#scenes` `data-d` attribute — this must initialise correctly when the theme editor adds/removes sections mid-page.
- **IntersectionObserver `.rv` reveal** — works fine but must re-initialise after theme editor DOM changes (`document.addEventListener('shopify:section:load', ...)`).
- **Hero carousel auto-advances on a `setInterval`** — must pause on `prefers-reduced-motion` and on theme editor focus.
- **Product rotator** cycles through 6 products — in production, the product list must be driven by schema block product pickers, not hardcoded class names.

### Shopify-Specific Issues
- **Prices in INR (`₹200`, `₹349`, `₹499`, `₹799`)** — must use `product.price | money` filter so Shopify handles currency formatting and multi-currency correctly.
- **"Add to cart" buttons** — prototype uses `<button>` with no form. In production, each card needs a `<form action="/cart/add" method="post">` with a `variant_id` input, or an AJAX cart API call.
- **Bundle "Build this box" CTAs** — link to `#shop` in the prototype. In production, these should link to a Shopify collection page or a bundle app URL set via schema.
- **Cart count dot** on the nav icon shows `0` hardcoded — must bind to `cart.item_count` via Liquid or the AJAX cart API.

---

## File Structure (Target)

```
theme/
├── sections/
│   ├── hero.liquid
│   ├── product-grid.liquid
│   ├── combos.liquid
│   ├── bundles.liquid
│   └── reviews-rail.liquid
├── snippets/
│   ├── product-card.liquid        (shared card used by product-grid and combos)
│   ├── combo-card.liquid
│   ├── bundle-tier.liquid
│   └── review-card.liquid
├── assets/
│   ├── section-hero.css
│   ├── section-product-grid.css
│   ├── section-combos.css
│   ├── section-bundles.css
│   ├── section-reviews-rail.css
│   ├── purelane-base.css          (shared design tokens, glass, buttons, type)
│   └── purelane-animations.js     (water scene, reveal observer, carousel)
```

---

*Use AI however you normally would. We build with agents here.*
