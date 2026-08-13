# Purelane — Shopify Dawn Migration
## Edge Case Register

> **References**: `implementation-plan.md` · `architecture.md`
> Every scenario listed here must be tested and pass before Phase 9 (QA) is marked complete.

---

## How to Use This Document

Each entry follows this structure:

| Field | Meaning |
|---|---|
| **ID** | Unique identifier for tracking (e.g. `EC-P-01`) |
| **Category** | Product / Schema / JS / CSS / Shopify / A11y / Perf |
| **Scenario** | What the edge condition is |
| **Expected behaviour** | What the page must do |
| **How to reproduce** | Steps to trigger the condition |
| **Fix / Guard** | The Liquid, CSS, or JS code that handles it |

---

## Category P — Product Data Edge Cases

### EC-P-01 · Sold-out product

| | |
|---|---|
| **Scenario** | A product's inventory reaches 0 and `inventory_policy` is set to deny (no oversell) |
| **Expected** | Product card shows a disabled "Sold out" button; no broken form; card layout does not shift |
| **Reproduce** | Set product 6 stock to 0 in Shopify admin |
| **Fix** | `{%- if product.available -%}` wraps the `<form>`; `{%- else -%}` renders `<button disabled>Sold out</button>` with `.sold-out` CSS class reducing opacity to `0.46` |

---

### EC-P-02 · Product with no image

| | |
|---|---|
| **Scenario** | A product has no media uploaded |
| **Expected** | Card image area shows a neutral placeholder background (`--g-bg` gradient); no broken `<img>` tag; card height stays the same as image-bearing cards |
| **Reproduce** | Product 7 — skip image upload |
| **Fix** | `{%- if product.featured_image -%} <img ...> {%- else -%} <span class="no-image" aria-label="No image available"></span> {%- endif -%}` — `.no-image` has `background: var(--g-bg); height: 150px` |

---

### EC-P-03 · Product with very long title

| | |
|---|---|
| **Scenario** | Product title exceeds 2 lines in the card |
| **Expected** | Title is clamped at 2 lines with an ellipsis; card height is uniform across the grid row |
| **Reproduce** | Product 8 has a 14-word title |
| **Fix** | `.card h4 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }` |

---

### EC-P-04 · Product with no compare-at price

| | |
|---|---|
| **Scenario** | `product.compare_at_price` is `nil` or equal to `product.price` |
| **Expected** | No strikethrough price shown; no discount badge shown; price row shows only the current price |
| **Reproduce** | Leave compare-at price blank on any product |
| **Fix** | `{%- if product.compare_at_price > product.price -%}` — only renders `<s>` and `<em>` block when condition is true |

---

### EC-P-05 · Discount percentage rounds to 0%

| | |
|---|---|
| **Scenario** | Price is `₹299` and compare-at is `₹300` — Liquid integer division gives `0%` off |
| **Expected** | Either show `1% off` (rounded up) or suppress the badge if saving < 5% |
| **Reproduce** | Set product price to `₹299`, compare-at to `₹300` |
| **Fix** | Add a minimum threshold: `{%- if saving >= 5 -%}<em>{{ saving }}% off</em>{%- endif -%}` — Liquid's `ceil` filter can round up if needed |

---

### EC-P-06 · Product with very short title (one word)

| | |
|---|---|
| **Scenario** | Product title is a single word (e.g. "Cleaner") |
| **Expected** | Title left-aligns normally; no extra whitespace or broken layout |
| **Reproduce** | Create a test product with a one-word title |
| **Fix** | No code change needed — CSS `line-clamp` handles this gracefully; verify visually |

---

### EC-P-07 · Product `alt` text is blank

| | |
|---|---|
| **Scenario** | `product.featured_image.alt` is empty string |
| **Expected** | `alt` falls back to `product.title` so the image is still accessible |
| **Reproduce** | Upload an image without setting alt text in Shopify admin |
| **Fix** | `alt="{{ product.featured_image.alt | default: product.title | escape }}"` |

---

### EC-P-08 · Product price is zero (free product)

| | |
|---|---|
| **Scenario** | A product is priced at `₹0` |
| **Expected** | Price displays as "Free" or `₹0.00`; no divide-by-zero in discount % calculation |
| **Reproduce** | Set a product price to `0` |
| **Fix** | Discount % guard: `{%- if product.compare_at_price > product.price and product.price > 0 -%}` |

---

### EC-P-09 · Product with more than 10 variants

| | |
|---|---|
| **Scenario** | Product has many variants (sizes, scents) |
| **Expected** | Card shows `selected_or_first_available_variant` without exposing a variant picker — card is not a PDP |
| **Reproduce** | Add 5+ variants to any product |
| **Fix** | `<input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">` — first available variant is added to cart; no variant UI needed on the grid |

---

## Category S — Section-Specific Edge Cases

### EC-S-01 · Hero — all 3 slide blocks are empty (no products assigned)

| | |
|---|---|
| **Scenario** | Merchant adds the Hero section but leaves all slide product pickers blank |
| **Expected** | Carousel renders with empty product areas (no broken `<img>` tags); `.hstage` has minimum height so it doesn't collapse |
| **Reproduce** | Add Hero section via theme editor; don't fill in any product pickers |
| **Fix** | `{%- if block.settings.product_1 != blank -%}` guard on each product render; `.hstage { min-height: 380px }` in CSS |

---

### EC-S-02 · Hero — only 1 slide block added (no carousel needed)

| | |
|---|---|
| **Scenario** | Merchant uses only one slide block |
| **Expected** | Carousel dots are hidden; no auto-advance timer runs; product displays statically |
| **Reproduce** | Add Hero section with exactly 1 slide block |
| **Fix** | In JS: `if (slides.length <= 1) return;` early exit in `HeroCarousel.init()`. In Liquid: `{%- if section.blocks.size > 1 -%}` wraps the `.hdots` element |

---

### EC-S-03 · Hero — slide price tag has no prices set

| | |
|---|---|
| **Scenario** | `block.settings.price` and `block.settings.saving_badge` are both empty |
| **Expected** | `.ptag` is hidden entirely; no empty card appears in hero |
| **Reproduce** | Leave price fields blank in a slide block |
| **Fix** | `{%- if block.settings.price != blank -%} <div class="glass-2 ptag"> ... </div> {%- endif -%}` |

---

### EC-S-04 · Product Grid — collection is empty

| | |
|---|---|
| **Scenario** | The selected collection has no products, or no collection is selected |
| **Expected** | A graceful "No products found" message appears; grid doesn't render an empty `.shelf` div |
| **Reproduce** | Select an empty collection in the product grid schema picker |
| **Fix** | `{%- assign col = collections[section.settings.collection] -%} {%- if col.products_count == 0 -%} <p class="body-s">No products found.</p> {%- else -%} ... {%- endif -%}` |

---

### EC-S-05 · Product Grid — collection has fewer products than `product_limit`

| | |
|---|---|
| **Scenario** | Merchant sets limit to 8 but the collection only has 3 products |
| **Expected** | Only 3 cards render; no empty card placeholders; grid aligns items left |
| **Reproduce** | Set `product_limit` to 8 on a collection with 3 products |
| **Fix** | Liquid `{% for ... limit: ... %}` naturally handles this — only iterates available products. CSS: `.shelf { align-items: start; }` on the grid container |

---

### EC-S-06 · Combos — a block has only 1 product assigned

| | |
|---|---|
| **Scenario** | Combo card is configured with only 1 product (no product 2 or 3) |
| **Expected** | Stack shows 1 product with no `+` separator; card body renders normally |
| **Reproduce** | Add a combo block with only `product_1` filled |
| **Fix** | Only render `+` separators between products that both exist: `{%- if forloop.index < products.size -%}<span class="plus">+</span>{%- endif -%}` |

---

### EC-S-07 · Combos — a block has no products at all

| | |
|---|---|
| **Scenario** | Merchant adds a combo block but leaves all 3 product pickers blank |
| **Expected** | The combo tray shows a neutral placeholder (dashed tile); card still renders; no broken images |
| **Reproduce** | Add a combo block with no products assigned |
| **Fix** | If `products` array is empty, render a single `.tile` placeholder in the stack with an SVG icon |

---

### EC-S-08 · Combos — rail has only 1 card (no scroll needed)

| | |
|---|---|
| **Scenario** | Only 1 combo block exists |
| **Expected** | The single card is left-aligned; no horizontal scroll; swipe cue is hidden |
| **Reproduce** | Add combos section with 1 block only |
| **Fix** | `.swipecue { display: none }` when `section.blocks.size <= 1`: `{%- if section.blocks.size > 1 -%} <div class="swipecue"> ... </div> {%- endif -%}` |

---

### EC-S-09 · Bundles — feature list textarea is empty

| | |
|---|---|
| **Scenario** | `block.settings.features` is blank |
| **Expected** | `<ul>` element is omitted entirely; no empty bullet points |
| **Reproduce** | Add a tier block and leave the features textarea blank |
| **Fix** | `{%- if block.settings.features != blank -%} <ul> ... </ul> {%- endif -%}` |

---

### EC-S-10 · Bundles — feature list has trailing blank lines

| | |
|---|---|
| **Scenario** | Merchant types features then presses Enter twice at the end — produces empty array items |
| **Expected** | Empty lines are stripped; no blank `<li>` items render |
| **Reproduce** | Type 2 features then press Enter 3 times in the textarea |
| **Fix** | `{%- if feature != blank and feature != '<br />' -%} <li>...</li> {%- endif -%}` inside the feature loop |

---

### EC-S-11 · Bundles — only 1 tier block (no grid needed)

| | |
|---|---|
| **Scenario** | Merchant adds only 1 tier |
| **Expected** | Single tier card renders full-width on desktop; no broken 3-col grid |
| **Reproduce** | Add bundles section with 1 block |
| **Fix** | CSS grid with `auto-fit` handles this automatically: `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))` |

---

### EC-S-12 · Reviews Rail — fewer than 3 review blocks

| | |
|---|---|
| **Scenario** | Only 1 or 2 review cards are configured |
| **Expected** | Marquee still animates but the loop may be too short — the gap between the end and start of the duplicated set is visible |
| **Reproduce** | Add reviews-rail section with 2 blocks |
| **Fix** | Set `min-width` on `.rcard` so that even 2 cards fill the viewport width; or add a minimum card count warning in schema description; or triple-render the blocks if `section.blocks.size < 4` |

---

### EC-S-13 · Reviews Rail — aggregate score is blank

| | |
|---|---|
| **Scenario** | `section.settings.aggregate_score` is empty |
| **Expected** | The `.revhead .agg` score block is hidden; review header still shows stars and count |
| **Reproduce** | Clear the aggregate score setting |
| **Fix** | `{%- if section.settings.aggregate_score != blank -%} <b>{{ section.settings.aggregate_score }}</b> {%- endif -%}` |

---

### EC-S-14 · Reviews Rail — review body is very long

| | |
|---|---|
| **Scenario** | A review card `body` field contains 200+ characters |
| **Expected** | Body text is clamped at 4 lines with ellipsis; card height stays uniform |
| **Reproduce** | Set a review block body to a 200+ character string |
| **Fix** | `.rcard p { -webkit-line-clamp: 4; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }` |

---

## Category T — Schema / Theme Editor Edge Cases

### EC-T-01 · Section added to a template that already has the same section

| | |
|---|---|
| **Scenario** | Merchant adds a second Hero section to the homepage |
| **Expected** | Both sections render independently with their own schema settings; the second hero does not inherit or overwrite the first hero's `section.id`; no duplicate SVG IDs in page source |
| **Reproduce** | Add the Hero section twice in the theme editor |
| **Fix** | All SVG `id` attributes use `section.id`: `id="wf-{{ section.id }}"` — each instance gets a unique ID |

---

### EC-T-02 · Section reordered in theme editor

| | |
|---|---|
| **Scenario** | Merchant drags the Hero section below the Product Grid |
| **Expected** | Scene scroll controller recalculates Y positions; the correct background scene shows for each section's scroll position |
| **Reproduce** | Drag sections to different positions in the theme editor sidebar |
| **Fix** | `document.addEventListener('shopify:section:reorder', () => Purelane.Scene.recalculate())` |

---

### EC-T-03 · Block deleted then undone

| | |
|---|---|
| **Scenario** | Merchant deletes a combo block, then presses Undo |
| **Expected** | Block reappears correctly; no JS errors; rail scroll position resets to start |
| **Reproduce** | Delete a combo block in theme editor → Ctrl+Z |
| **Fix** | `shopify:section:load` event re-inits the whole section; the carousel re-init resets scroll to `0` |

---

### EC-T-04 · Max blocks reached

| | |
|---|---|
| **Scenario** | Merchant tries to add a 9th combo block when `max_blocks` is `8` |
| **Expected** | Shopify theme editor disables the "Add block" button automatically; no code change needed |
| **Reproduce** | Add 8 combo blocks and try to add a 9th |
| **Fix** | Handled by Shopify — `"max_blocks": 8` in schema JSON. Verify the button is disabled at the limit. |

---

### EC-T-05 · Section has no blocks at all (zero blocks)

| | |
|---|---|
| **Scenario** | A section that requires blocks (Combos, Bundles, Reviews) is added with 0 blocks |
| **Expected** | Section renders a placeholder message, not an empty container with awkward whitespace |
| **Reproduce** | Add each block-based section without adding any blocks |
| **Fix** | `{%- if section.blocks.size == 0 -%} <p class="body-s" style="text-align:center; padding: 40px 0;">Add blocks using the theme editor to populate this section.</p> {%- endif -%}` |

---

### EC-T-06 · Product picker left blank in a block

| | |
|---|---|
| **Scenario** | A slide/combo/bundle block has a product picker that was never filled |
| **Expected** | No broken image, no nil error in Liquid — the slot is gracefully skipped |
| **Reproduce** | Add a block without filling the product picker |
| **Fix** | Every product reference is guarded: `{%- if block.settings.product_1 != blank -%}` |

---

### EC-T-07 · Theme editor preview mode (iframe context)

| | |
|---|---|
| **Scenario** | The merchant is previewing the store in the Shopify theme editor iframe |
| **Expected** | Hero carousel does NOT auto-advance (it would be distracting while editing); all sections are visible and not collapsed |
| **Reproduce** | Open the theme editor — the carousel should be static |
| **Fix** | `if (window.Shopify?.designMode) return;` inside `HeroCarousel.init()` |

---

## Category J — JavaScript / Animation Edge Cases

### EC-J-01 · JavaScript is disabled

| | |
|---|---|
| **Scenario** | User visits with JS disabled or blocked by an ad blocker |
| **Expected** | All content is readable; products, prices, copy are all visible; hero shows the first slide statically; reviews show as a static list (no animation); "Add to cart" form works via native HTML form submission |
| **Reproduce** | Disable JavaScript in Chrome DevTools → Network → Block scripts |
| **Fix** | HTML-first architecture: carousel first slide has class `.on` in Liquid output so it's visible without JS; reviews track shows first set of cards statically; form action works without JS |

---

### EC-J-02 · `prefers-reduced-motion: reduce` is active

| | |
|---|---|
| **Scenario** | User has enabled "Reduce motion" in OS accessibility settings |
| **Expected** | Water animation stopped; review marquee stopped; reveal animations instant (no fade-in); hero carousel does not auto-advance |
| **Reproduce** | macOS: System Settings → Accessibility → Reduce motion. Windows: Settings → Ease of access → Reduce motion |
| **Fix** | `@media (prefers-reduced-motion: reduce) { * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; } .rv { opacity: 1; transform: none; filter: none; } }` (already in prototype — verify it's preserved) |

---

### EC-J-03 · Page loses focus (tab switching)

| | |
|---|---|
| **Scenario** | User switches to another browser tab |
| **Expected** | Hero carousel auto-advance pauses to save CPU; it resumes when the tab becomes active again |
| **Reproduce** | Open the homepage, switch to another tab, come back |
| **Fix** | `document.addEventListener('visibilitychange', () => { if (document.hidden) HeroCarousel.pause(); else HeroCarousel.resume(); })` |

---

### EC-J-04 · Multiple Hero sections on the same page

| | |
|---|---|
| **Scenario** | Two Hero sections exist (see EC-T-01) |
| **Expected** | Each carousel operates independently; clicking dots in Hero 1 does not affect Hero 2 |
| **Reproduce** | Add 2 Hero sections |
| **Fix** | `HeroCarousel.init()` scopes its querySelector to `section.id` — no global `.hslide` selectors |

---

### EC-J-05 · `IntersectionObserver` not supported

| | |
|---|---|
| **Scenario** | Very old browser (Safari < 12.1) that doesn't support `IntersectionObserver` |
| **Expected** | All `.rv` elements are immediately visible (no invisible content) |
| **Reproduce** | In JS, temporarily delete `window.IntersectionObserver` |
| **Fix** | `if (!('IntersectionObserver' in window)) { document.querySelectorAll('.rv').forEach(el => el.classList.add('in')); return; }` |

---

### EC-J-06 · Scene controller fires before DOM is ready

| | |
|---|---|
| **Scenario** | `DOMContentLoaded` fires before all sections are painted (unlikely but possible with slow CSS) |
| **Expected** | Scene controller still initialises correctly on first scroll |
| **Reproduce** | Throttle CPU to 4× slowdown in DevTools; check if scene is active on initial load |
| **Fix** | `Scene.init()` is called inside `DOMContentLoaded` callback — already guarded. Also call `Scene._onScroll()` immediately after init to set initial state |

---

### EC-J-07 · Review marquee track width less than viewport width

| | |
|---|---|
| **Scenario** | Only 2 very short review cards — the doubled track is narrower than the viewport |
| **Expected** | Animation should not produce a blank white strip after the last card loops |
| **Reproduce** | Add 2 very short review cards and view on a 1440 px monitor |
| **Fix** | `.revtrack { width: max-content; min-width: 200% }` — ensures the doubled set always overflows the viewport |

---

## Category C — CSS / Layout Edge Cases

### EC-C-01 · Long product name in combo stack

| | |
|---|---|
| **Scenario** | A product in the combo stack has a 40-character label below its image |
| **Expected** | Label wraps cleanly; the `.stack .it` column does not overflow its flex width |
| **Reproduce** | Set `product_1` in a combo block to a product with a very long title |
| **Fix** | `.stack .it span { display: -webkit-box; -webkit-line-clamp: 2; overflow: hidden; font-size: 8.6px; }` — already in prototype; verify it's preserved |

---

### EC-C-02 · Very wide screen (≥ 1600 px)

| | |
|---|---|
| **Scenario** | Ultra-wide monitor at 1920 px+ |
| **Expected** | Content is capped at `--maxw: 1180px` and centred; no content stretches to fill the full width |
| **Reproduce** | Open browser at 1920 px width |
| **Fix** | `.wrap { max-width: var(--maxw); margin: 0 auto; }` on all section wrappers — already in design token; verify every section uses `.wrap` |

---

### EC-C-03 · Very narrow screen (320 px — iPhone SE 1st gen)

| | |
|---|---|
| **Scenario** | Viewport width = 320 px |
| **Expected** | No horizontal overflow; hero copy is readable; combo rail cards are not cut off on the left |
| **Reproduce** | DevTools → 320 × 568 |
| **Fix** | Hero: `.hero-prod { width: min(92vw, 360px); }` at `max-width: 420px` (already in prototype). Combo rail: `padding: 4px 14px` at mobile. Review: `--sec-y: 22px` at 760 px. |

---

### EC-C-04 · Bundle tier `.qty` overflows on mobile

| | |
|---|---|
| **Scenario** | The large `52px` quantity number in a bundle tier doesn't fit on a 375 px card |
| **Expected** | Quantity reduces to `44px` on mobile and stays within the card |
| **Reproduce** | View bundles section at 375 px |
| **Fix** | `@media (max-width: 760px) { .tier .qty { font-size: 44px; } }` — already in prototype; verify it's moved to `section-bundles.css` |

---

### EC-C-05 · Glass cards stack below each other on portrait iPad (768 px)

| | |
|---|---|
| **Scenario** | Bundles section shows 1-col layout on 768 px (below the `760px` breakpoint) |
| **Expected** | Tiers stack vertically and are full-width; no partial overlap |
| **Reproduce** | View at exactly 768 px |
| **Fix** | Breakpoint is `min-width: 760px` — at 768 px the 3-col grid applies. Verify the transition is clean at 759 px → 760 px |

---

### EC-C-06 · Hero stage collapses when no product images are assigned

| | |
|---|---|
| **Scenario** | All 3 hero slides have no products → `.hstage` has no content |
| **Expected** | `.hstage` maintains minimum height; page doesn't jump |
| **Reproduce** | Clear all product pickers on all hero slide blocks |
| **Fix** | `.hstage { min-height: clamp(300px, 44svh, 430px); }` — forces height even when content is empty |

---

### EC-C-07 · `svh` unit not supported (Android WebView)

| | |
|---|---|
| **Scenario** | Browser doesn't support `svh` units — hero uses `min-height: 100svh` |
| **Expected** | Falls back to `100vh` gracefully |
| **Reproduce** | Open in an older Android WebView |
| **Fix** | `min-height: 100vh; min-height: 100svh;` — browsers that don't know `svh` use `vh` |

---

## Category SP — Shopify Platform Edge Cases

### EC-SP-01 · Multi-currency store

| | |
|---|---|
| **Scenario** | Store has multi-currency enabled (e.g. USD + INR) |
| **Expected** | Product prices in the grid, combos, and bundles convert correctly; the `| money` filter respects the customer's currency |
| **Reproduce** | Enable multi-currency in the dev store settings (requires Shopify Markets) |
| **Fix** | All prices use `product.price | money` — the `money` filter is currency-aware. Bundle/combo prices in schema settings are static text strings (e.g. `₹499`) — document this limitation in build notes: schema prices don't auto-convert |

---

### EC-SP-02 · Cart AJAX request fails (network error)

| | |
|---|---|
| **Scenario** | User clicks "Add to cart" and the network drops |
| **Expected** | Dawn's built-in cart drawer shows an error state or the page reloads with an error message |
| **Reproduce** | Throttle network to "Offline" in DevTools, then click Add to cart |
| **Fix** | We use native `<form action="/cart/add">` — Dawn's cart JS intercepts this. If JS fails, the form submits as a full page load, which Shopify handles with a native error page. This is the correct fallback. |

---

### EC-SP-03 · Variant is sold out but product is available

| | |
|---|---|
| **Scenario** | A product has multiple variants; only the first variant is sold out but others are in stock |
| **Expected** | `product.available` is `true` (some variants exist); card shows "Add to cart" using the first *available* variant |
| **Reproduce** | Create a product with 2 variants; mark variant 1 as sold out; leave variant 2 in stock |
| **Fix** | Use `product.selected_or_first_available_variant.id` — this automatically selects the first available variant |

---

### EC-SP-04 · Collection handle is wrong or collection is deleted

| | |
|---|---|
| **Scenario** | Merchant types an incorrect collection handle in the product grid schema, or the collection is deleted from admin |
| **Expected** | Section renders the empty state message: "No products found." — no Liquid error |
| **Reproduce** | Set `collection` setting to a handle that doesn't exist |
| **Fix** | `{%- assign col = collections[section.settings.collection] -%}` — if the collection doesn't exist, `col` is `nil`; then `col.products_count` is `nil` (falsy) → the empty state message shows. Wrap with `{%- if col and col.products_count > 0 -%}` |

---

### EC-SP-05 · Metafields not set on a product

| | |
|---|---|
| **Scenario** | `product.metafields.reviews.rating` returns `nil` |
| **Expected** | Rating row is hidden; no "nil" text or empty stars displayed |
| **Reproduce** | Leave metafields unset on any product |
| **Fix** | `{%- assign rating = product.metafields.reviews.rating.value -%} {%- if rating -%} <div class="rate">...</div> {%- endif -%}` |

---

### EC-SP-06 · Theme is published without the required sections in `index.json`

| | |
|---|---|
| **Scenario** | Developer publishes the theme but forgets to update `templates/index.json` with the new section |
| **Expected** | Section does not appear on the homepage; no error |
| **Reproduce** | Remove a section from `index.json` and publish |
| **Fix** | Checklist item in Phase 9 QA: verify `index.json` lists all 5 sections in correct order before final push |

---

### EC-SP-07 · Product in a combo/bundle block is unpublished or deleted

| | |
|---|---|
| **Scenario** | A product referenced in a combo block's schema picker is later deleted from the store |
| **Expected** | The slot renders as blank (no broken reference or Liquid error) |
| **Reproduce** | Assign a product to a combo block, then delete the product from admin |
| **Fix** | Shopify's schema product picker returns `nil` for deleted products; the `{%- if block.settings.product_1 != blank -%}` guard handles this |

---

## Category A — Accessibility Edge Cases

### EC-A-01 · Keyboard navigation through combo rail

| | |
|---|---|
| **Scenario** | User navigates the combo rail using only Tab/Enter |
| **Expected** | Each combo card's CTA button is reachable via Tab; focus order follows visual left-to-right order |
| **Reproduce** | Hide mouse; use Tab to navigate through the combo section |
| **Fix** | Combo cards are `<article>` elements with an `<a>` CTA button — naturally tab-focusable. Verify focus order matches DOM order (which matches visual order) |

---

### EC-A-02 · Screen reader announces review marquee as live region

| | |
|---|---|
| **Scenario** | Screen reader user encounters the auto-scrolling review rail |
| **Expected** | Screen reader does not read out every card repeatedly as the marquee animates |
| **Reproduce** | Enable VoiceOver (macOS) or NVDA (Windows) and navigate to the reviews section |
| **Fix** | `aria-live="off"` on `.revtrack` (default for `role="marquee"`); `aria-label="Customer reviews"` on the `.revrail` wrapper. The marquee animation is CSS-only — screen readers read the DOM, not the visual position. |

---

### EC-A-03 · Focus trap in mobile hero badge strip

| | |
|---|---|
| **Scenario** | Mobile badge strip has 3 `<div>` elements that look interactive but are decorative |
| **Expected** | Badge strip `<div>` elements are not focusable; they don't appear in Tab order |
| **Reproduce** | Tab through the hero section on a mobile-width viewport |
| **Fix** | Badge strip items are `<div>` elements (non-interactive), not `<button>` or `<a>`. They must not have `tabindex` set. Verify in DevTools Accessibility tree. |

---

### EC-A-04 · Color contrast of `.kicker` text

| | |
|---|---|
| **Scenario** | `.kicker` uses `--paper-3: rgba(36,26,61,.56)` on the light `--ink` background |
| **Expected** | Contrast ratio meets WCAG AA (4.5:1 for small text) |
| **Reproduce** | Use Chrome DevTools → Accessibility → Color contrast picker on a `.kicker` element |
| **Fix** | If contrast fails, darken `--paper-3` to `rgba(36,26,61,.70)` or use `--paper-2`. Check actual ratio with the Lighthouse accessibility audit. |

---

### EC-A-05 · Hero carousel — screen reader announces slide changes

| | |
|---|---|
| **Scenario** | Hero carousel auto-advances to slide 2 |
| **Expected** | Screen reader does NOT interrupt reading to announce the slide change (would be very disruptive) |
| **Reproduce** | Enable VoiceOver and wait on the hero section |
| **Fix** | `.hstage` must NOT have `aria-live` set. Dots use `aria-label="Show slide N"`. The inactive slides use `aria-hidden="true"` and the active one uses `aria-hidden="false"` — toggled by the carousel JS |

---

## Category PE — Performance Edge Cases

### EC-PE-01 · Too many `backdrop-filter` elements on mobile

| | |
|---|---|
| **Scenario** | All 8 product grid cards have `backdrop-filter: blur(24px)` — GPU compositing on 8 layers simultaneously on a budget Android phone |
| **Expected** | Page scrolls at 60 fps on mid-range Android; no jank |
| **Reproduce** | Test on an Android device with CPU throttling 6× in DevTools |
| **Fix** | Remove `backdrop-filter` from product grid cards (`.card`), combo cards (`.combo`), and review cards (`.rcard`). Keep it only on: nav pill, hero badge panel, ticker bar. |

---

### EC-PE-02 · Hero section LCP is a text node, not the product image

| | |
|---|---|
| **Scenario** | Lighthouse identifies the hero `<h1>` as the LCP element instead of the product image |
| **Expected** | The hero product image is the LCP element; it should load eagerly and fast |
| **Reproduce** | Run Lighthouse → check "Largest Contentful Paint element" in the report |
| **Fix** | For the first hero slide's product image: `loading="eager" fetchpriority="high"` — all other images use `loading="lazy"` |

---

### EC-PE-03 · `purelane-animations.js` blocks rendering on slow connections

| | |
|---|---|
| **Scenario** | On a slow 3G connection, the JS file (if not deferred) delays FCP |
| **Expected** | Page content is visible before JS executes |
| **Reproduce** | Set Network to "Slow 3G" in DevTools; check if page is blank until JS loads |
| **Fix** | `<script src="{{ 'purelane-animations.js' | asset_url }}" defer></script>` in `theme.liquid` — `defer` attribute ensures HTML parsing is not blocked |

---

### EC-PE-04 · Water SVG causes excessive paint area on mobile

| | |
|---|---|
| **Scenario** | The `.scenes` fixed background with water SVGs paints the entire viewport on every scroll event on mobile |
| **Expected** | No excessive paint area; fixed backgrounds should be composited |
| **Reproduce** | Chrome DevTools → Rendering → Paint flashing → scroll the page |
| **Fix** | `.scenes { will-change: transform; }` promotes it to its own compositor layer; `transform: translateZ(0)` forces GPU compositing. Verify this doesn't cause other issues. |

---

### EC-PE-05 · Total CSS file size exceeds 50 KB

| | |
|---|---|
| **Scenario** | All section CSS files + base file combined exceed 50 KB uncompressed |
| **Expected** | Gzipped size stays under 15 KB |
| **Reproduce** | Check Network tab → filter by CSS → sum all file sizes |
| **Fix** | Remove all V1 dark palette CSS (estimated ~18 KB saving); remove duplicate `backdrop-filter` declarations; remove unused `.pdp-*` classes that exist in the prototype (PDP styles are not in scope) |

---

## Quick Reference — Edge Case Coverage Checklist

Use this as the final QA sign-off checklist before Phase 10 (Deliverables).

```
PRODUCT DATA
[ ] EC-P-01  Sold-out product — disabled button
[ ] EC-P-02  No-image product — placeholder, no broken img
[ ] EC-P-03  Long title — 2-line clamp
[ ] EC-P-04  No compare-at price — no strikethrough shown
[ ] EC-P-05  Near-zero discount % — badge suppressed below 5%
[ ] EC-P-07  Blank alt text — falls back to product.title
[ ] EC-P-08  Free product — no divide-by-zero error
[ ] EC-P-09  Multi-variant product — first available variant added to cart

SECTION-SPECIFIC
[ ] EC-S-01  Hero with no products — no broken images
[ ] EC-S-02  Hero with 1 slide — no carousel dots, no auto-advance
[ ] EC-S-03  Hero price tag empty — ptag hidden
[ ] EC-S-04  Product grid — empty collection message
[ ] EC-S-05  Product grid — fewer products than limit
[ ] EC-S-06  Combo with 1 product — no stray + separator
[ ] EC-S-07  Combo with no products — placeholder tile
[ ] EC-S-08  Combo rail with 1 card — no swipe cue
[ ] EC-S-09  Bundle features blank — ul omitted
[ ] EC-S-10  Bundle feature trailing newlines — no blank li
[ ] EC-S-11  Bundle with 1 tier — full-width card
[ ] EC-S-12  Reviews rail with < 3 cards — loop gap handled
[ ] EC-S-13  Reviews aggregate score blank — element hidden
[ ] EC-S-14  Very long review body — 4-line clamp

SCHEMA / THEME EDITOR
[ ] EC-T-01  Two Hero sections — unique SVG IDs per instance
[ ] EC-T-02  Sections reordered — scene recalculates
[ ] EC-T-03  Block deleted then undone — no JS errors
[ ] EC-T-05  Section with zero blocks — placeholder message
[ ] EC-T-06  Empty product picker — no Liquid nil error
[ ] EC-T-07  Theme editor preview — carousel does not auto-advance

JAVASCRIPT
[ ] EC-J-01  JS disabled — all content visible, form works
[ ] EC-J-02  prefers-reduced-motion — all animations off
[ ] EC-J-03  Tab switching — carousel pauses
[ ] EC-J-05  No IntersectionObserver — all .rv elements visible immediately
[ ] EC-J-07  Marquee track too narrow — min-width: 200% applied

CSS / LAYOUT
[ ] EC-C-02  1920px ultra-wide — content capped at 1180px
[ ] EC-C-03  320px narrow — no horizontal overflow
[ ] EC-C-06  Hero with no products — hstage maintains height
[ ] EC-C-07  svh fallback — vh is also declared

SHOPIFY PLATFORM
[ ] EC-SP-01  Multi-currency — money filter used everywhere
[ ] EC-SP-03  Multi-variant sold-out — first available variant used
[ ] EC-SP-04  Missing collection — empty state, no Liquid error
[ ] EC-SP-05  Metafields not set — rating row hidden
[ ] EC-SP-07  Referenced product deleted — block renders blank

ACCESSIBILITY
[ ] EC-A-01  Combo rail keyboard nav — all CTAs reachable
[ ] EC-A-03  Badge strip not focusable
[ ] EC-A-04  Kicker text contrast ≥ 4.5:1
[ ] EC-A-05  Carousel slide changes silent for screen reader

PERFORMANCE
[ ] EC-PE-01  No backdrop-filter on scroll-heavy card sections
[ ] EC-PE-02  Hero product image is LCP element (eager + fetchpriority)
[ ] EC-PE-03  purelane-animations.js is deferred
[ ] EC-PE-05  Total CSS < 50KB uncompressed (V1 palette deleted)
```

---

*Edge Case Register v1.0 — derived from `implementation-plan.md` and `architecture.md`*
