# Purelane — Shopify Dawn Migration
## Architecture Document

> **Source**: Derived from `PROBLEM_STATEMENT.md` and direct analysis of `purelane-homepage.html` (1,717 lines, 151 KB).

---

## 1. System Overview

```
┌─────────────────────────────────────────────────────────┐
│                   Shopify Admin                          │
│  Products · Collections · Metafields · Theme Editor      │
└───────────────────────┬─────────────────────────────────┘
                        │ Liquid data context
                        ▼
┌─────────────────────────────────────────────────────────┐
│               Dawn Theme (templates/)                    │
│  templates/index.json  ←  section order array            │
└───────────────────────┬─────────────────────────────────┘
                        │ {% section 'hero' %} etc.
                        ▼
┌─────────────────────────────────────────────────────────┐
│                   Sections (5 files)                     │
│  hero · product-grid · combos · bundles · reviews-rail   │
│  Each carries: schema · stylesheet_tag · script_tag      │
└─────────┬──────────────────────────┬────────────────────┘
          │ {% render snippet %}      │ {{ asset_url }}
          ▼                          ▼
┌──────────────────┐      ┌──────────────────────────────┐
│   Snippets (4)   │      │     Assets                   │
│  product-card    │      │  purelane-base.css            │
│  combo-card      │      │  section-*.css  (5 files)     │
│  bundle-tier     │      │  purelane-animations.js       │
│  review-card     │      └──────────────────────────────┘
└──────────────────┘
```

### Data Sources

| Data type | Source in Shopify | Liquid accessor |
|---|---|---|
| Product title, price, compare-at | Product admin | `product.title`, `product.price | money`, `product.compare_at_price | money` |
| Product image | Product media | `product.featured_image | image_url: width: 600` |
| Sold-out state | Product variant | `product.available` |
| Pill label (Best seller / New) | Product tag | `product.tags contains 'best-seller'` |
| Review score + count | Custom metafield | `product.metafields.reviews.rating`, `product.metafields.reviews.count` |
| Combo card content | Section block settings | `block.settings.title`, `block.settings.price`, etc. |
| Bundle tier content | Section block settings | `block.settings.quantity`, `block.settings.price`, etc. |
| Review card content | Section block settings | `block.settings.reviewer_name`, `block.settings.body`, etc. |
| Aggregate review score | Section settings | `section.settings.aggregate_score` |
| Hero heading / CTA | Section settings | `section.settings.heading`, `section.settings.cta_label` |
| Cart item count | Liquid global | `cart.item_count` |

---

## 2. Full File & Folder Structure

```
theme/
│
├── templates/
│   └── index.json                    ← section order for homepage
│
├── sections/
│   ├── hero.liquid                   ← Section 01
│   ├── product-grid.liquid           ← Section 02
│   ├── combos.liquid                 ← Section 03
│   ├── bundles.liquid                ← Section 04
│   └── reviews-rail.liquid           ← Section 05
│
├── snippets/
│   ├── product-card.liquid           ← shared by product-grid + combos stack
│   ├── combo-card.liquid             ← single combo card (rendered by combos.liquid)
│   ├── bundle-tier.liquid            ← single tier card (rendered by bundles.liquid)
│   └── review-card.liquid            ← single review card (rendered by reviews-rail.liquid)
│
├── assets/
│   ├── purelane-base.css             ← design tokens, glass, buttons, type, utilities
│   ├── purelane-animations.js        ← all JS: scene, reveal, carousel, rotator
│   ├── section-hero.css
│   ├── section-product-grid.css
│   ├── section-combos.css
│   ├── section-bundles.css
│   └── section-reviews-rail.css
│
└── layout/
    └── theme.liquid                  ← link purelane-base.css once here
```

### Responsibility rules
- **Sections** own: schema JSON, top-level HTML structure, stylesheet/script tags, block iteration.
- **Snippets** own: repeatable card/tile HTML. They receive variables via `{% render 'snippet', var: value %}`.
- **Assets** own: all CSS rules and all JavaScript. No `<style>` or `<script>` blocks with logic inside `.liquid` files (only `<script>` tags that reference asset files are permitted).

---

## 3. CSS Architecture

### 3.1 Design Token File — `purelane-base.css`

All CSS custom properties from the V2 (light) palette only. V1 dark palette is **deleted entirely**.

```css
/* purelane-base.css — single source of truth for tokens */
:root {
  /* Palette — V2 light only */
  --ink: #f4f0fb;
  --deep: #e2daf3;
  --brand: #4b3a8f;
  --brand-lt: #6b55b8;
  --paper: #241a3d;
  --paper-2: rgba(36,26,61,.78);
  --paper-3: rgba(36,26,61,.56);
  --accent: #b8701c;
  --accent-2: #c9761d;
  --surface: #17102b;

  /* Glass system */
  --g-bg: linear-gradient(158deg, rgba(255,255,255,.80), rgba(236,230,247,.56) 58%, rgba(222,212,240,.50));
  --g-line: rgba(75,58,143,.16);
  --g-shadow: 0 22px 54px rgba(58,44,112,.13);
  --g-inset: inset 0 1px 0 rgba(255,255,255,.92);

  /* Layout */
  --r: 26px;
  --r-sm: 16px;
  --maxw: 1180px;
  --sec-y: 34px;
  --ease: cubic-bezier(.2,.7,.2,1);
}

/* Typography, .glass, .glass-2, .btn, .btn-primary, .btn-ghost,
   .btn-sm, .wrap, .kicker, .lede, .body-s, .d1–d4,
   .rv / .rv.in reveal classes, focus-visible, reduced-motion block */
```

### 3.2 Section Stylesheets

Each section stylesheet is loaded with `{{ 'section-hero.css' | asset_url | stylesheet_tag }}` inside its `.liquid` file. This means the CSS is only downloaded when the section exists on the page.

| File | Owns |
|---|---|
| `section-hero.css` | `.hero`, `.hero-grid`, `.hero-copy`, `.hstage`, `.hslide`, `.hp`, `.ptag`, `.hdots`, `.badges`, `.badgestrip`, `.scenes`, `.water`, `.wl-*`, `@keyframes drift-*`, `.bub`, `.vig` |
| `section-product-grid.css` | `.shelf`, `.card`, `.card .shot`, `.card .pill`, `.card .pr`, `.card .rate` |
| `section-combos.css` | `.comborail`, `.combo`, `.combo .tray`, `.stack`, `.stack .it`, `.combo .body`, `.combo .prow`, `.swipecue`, `.railnote` |
| `section-bundles.css` | `.tiers`, `.tier`, `.tier .tag`, `.tier .qty`, `.tier .price`, `.tierpix`, `.wb`, `.wb-i` |
| `section-reviews-rail.css` | `.revband`, `.revhead`, `.revrail`, `.revtrack`, `.rcard`, `@keyframes marq` |

### 3.3 Backdrop-filter Strategy

`backdrop-filter` is expensive at scroll. Apply it **only** where the element is above-the-fold or stationary:

| Element | Strategy |
|---|---|
| Nav pill `.navpill` | Keep — fixed, above fold, painted once |
| Hero `.badges` panel | Keep — above fold |
| Water `.scenes` background | No blur needed — it's a background layer |
| Product cards `.card` (in grid, combos, bundles) | **Remove `backdrop-filter`**, use `box-shadow` + opaque `background` instead |
| Review cards `.rcard` | **Remove `backdrop-filter`** |
| Ticker bar | Keep — thin strip, minimal cost |

---

## 4. JavaScript Architecture

All JS lives in a single asset: `purelane-animations.js`.
It uses an **IIFE module pattern** with a public `Purelane` namespace to avoid global collisions.

### 4.1 Module Map

```
purelane-animations.js
│
├── Purelane.Scene         — scroll-driven background colour scene switcher
├── Purelane.Reveal        — IntersectionObserver for .rv → .in
├── Purelane.HeroCarousel  — hero product stage (3 slides, auto-advance)
├── Purelane.Rotator       — proof section product rotator
└── Purelane.init()        — bootstraps all modules, called on DOMContentLoaded
```

### 4.2 Init Pattern

```js
// purelane-animations.js
const Purelane = (() => {
  // ... module definitions

  function init() {
    Scene.init();
    Reveal.init();
    HeroCarousel.init();
    Rotator.init();
  }

  // Theme editor compatibility — re-init when a section is added/reloaded
  document.addEventListener('shopify:section:load', init);
  document.addEventListener('shopify:section:reorder', () => Scene.recalculate());

  return { init };
})();

document.addEventListener('DOMContentLoaded', Purelane.init);
```

### 4.3 Module Specifications

#### `Purelane.Scene`
- Reads all `[data-scene]` section elements and their Y positions
- On `scroll`, finds the section currently in the viewport and sets `data-d` on `#scenes`
- **Theme editor**: re-runs `recalculate()` on `shopify:section:reorder` to rebuild section Y positions
- **Reduced motion**: if `prefers-reduced-motion: reduce`, sets `data-d="1"` and never changes it

#### `Purelane.Reveal`
- Creates a single `IntersectionObserver` that adds `.in` to every `.rv` element when it enters the viewport at `threshold: 0.12`
- **Theme editor**: re-observes all `.rv` elements on `shopify:section:load` (new sections may have unobserved `.rv` nodes)

#### `Purelane.HeroCarousel`
- Cycles hero slides (`.hslide`) on a `setInterval` (3 s default)
- Dot buttons (`.hdots button`) allow manual navigation
- **Paused when**: `prefers-reduced-motion` is set OR `document.hidden` is true OR theme editor is active (detected via `Shopify.designMode`)
- Clears and resets interval on manual dot click

#### `Purelane.Rotator`
- Cycles proof section product images (`.rot .frame .pimg`) on a 2.5 s interval
- Caption (`b`, `span`) inside `.rot .cap` updates from `data-name` / `data-note` attributes on each product image element
- Product list is driven by how many `.pimg` elements the Liquid renders — no hardcoded class names

---

## 5. Section Architecture (Section-by-Section)

---

### 5.1 Section 01 — Hero (`sections/hero.liquid`)

#### Liquid Structure
```
hero.liquid
├── {{ 'section-hero.css' | asset_url | stylesheet_tag }}
├── <div class="scenes" id="scenes-{{ section.id }}">   ← scoped ID
│   └── SVG water layers (IDs namespaced: wf-{{ section.id }})
├── <section class="hero" data-scene="1">
│   ├── .badges (schema settings: 3 badge items)
│   ├── .hero-copy
│   │   ├── h1 ← section.settings.heading
│   │   ├── p.lede ← section.settings.subheading
│   │   ├── .hero-cta ← section.settings.cta_primary_label / url
│   │   └── .badgestrip (mobile) ← same badge settings
│   └── .hero-prod #hstage
│       └── {% for block in section.blocks where block.type == 'slide' %}
│           └── .hslide (product images from block.settings.product_1/2/3)
│               └── .ptag (block.settings.price_label, price, compare, saving)
└── {{ 'purelane-animations.js' | asset_url | script_tag }}
```

#### Schema Design
```json
{
  "name": "Hero",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Clean That Lasts" },
    { "type": "textarea", "id": "subheading", "label": "Subheading" },
    { "type": "text", "id": "cta_primary_label", "label": "Primary CTA label", "default": "Shop now" },
    { "type": "url", "id": "cta_primary_url", "label": "Primary CTA URL" },
    { "type": "text", "id": "cta_secondary_label", "label": "Secondary CTA label", "default": "How it works" },
    { "type": "url", "id": "cta_secondary_url", "label": "Secondary CTA URL" },
    { "type": "text", "id": "badge_1_label", "label": "Badge 1 text", "default": "Plant powered" },
    { "type": "text", "id": "badge_2_label", "label": "Badge 2 text", "default": "Safe for kids & pets" },
    { "type": "text", "id": "badge_3_label", "label": "Badge 3 text", "default": "Zero harsh chemicals" }
  ],
  "blocks": [
    {
      "type": "slide",
      "name": "Hero slide",
      "settings": [
        { "type": "product", "id": "product_1", "label": "Product 1" },
        { "type": "product", "id": "product_2", "label": "Product 2 (optional)" },
        { "type": "product", "id": "product_3", "label": "Product 3 (optional)" },
        { "type": "text", "id": "price_label", "label": "Price label", "default": "Single bottle" },
        { "type": "text", "id": "saving_badge", "label": "Saving badge text", "default": "33% off" }
      ]
    }
  ],
  "max_blocks": 3,
  "presets": [{ "name": "Hero" }]
}
```

#### Key Fix: Duplicate SVG IDs
The water SVG uses `id="wf"`, `id="wf2"`, `id="cg"` etc. In the section, namespace every `id` and `url()` reference:

```liquid
{%- assign sid = section.id -%}
<filter id="wf-{{ sid }}"> ...
<feDisplacementMap ... in2="n" />
<!-- reference: filter="url(#wf-{{ sid }})" -->
```

---

### 5.2 Section 02 — Shop / Product Grid (`sections/product-grid.liquid`)

#### Liquid Structure
```
product-grid.liquid
├── {{ 'section-product-grid.css' | asset_url | stylesheet_tag }}
├── <section class="sec" id="shop">
│   ├── .panel-head
│   │   ├── h2 ← section.settings.heading
│   │   └── p.lede ← section.settings.subheading
│   └── <div class="shelf">
│       └── {% assign col = collections[section.settings.collection] %}
│           {% for product in col.products limit: section.settings.product_limit %}
│               {% render 'product-card', product: product %}
│           {% endfor %}
```

#### Schema Design
```json
{
  "name": "Product grid",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Loved by 30,000 homes" },
    { "type": "text", "id": "subheading", "label": "Subheading" },
    { "type": "collection", "id": "collection", "label": "Collection to display" },
    { "type": "range", "id": "product_limit", "min": 2, "max": 12, "step": 2, "label": "Products to show", "default": 8 }
  ],
  "presets": [{ "name": "Product grid" }]
}
```

#### Snippet: `product-card.liquid`
```liquid
{%- comment -%} Called with: product, pill_label (optional) {%- endcomment -%}
{%- assign pill = product.tags | where: 'best-seller' | first -%}
{%- if pill %}{%- assign pill_label = 'Best seller' -%}{%- endif -%}
{%- if product.tags contains 'new' %}{%- assign pill_label = 'New' -%}{%- endif -%}

<article class="glass card" {{ block.shopify_attributes }}>
  <div class="shot">
    {%- if pill_label %}
      <span class="pill">{{ pill_label }}</span>
    {%- endif %}
    {%- if product.featured_image %}
      <img
        src="{{ product.featured_image | image_url: width: 400 }}"
        alt="{{ product.featured_image.alt | escape }}"
        width="400"
        loading="lazy"
        decoding="async">
    {%- else %}
      <span class="no-image" aria-label="No image available"></span>
    {%- endif %}
  </div>

  <h4>{{ product.title }}</h4>

  {%- assign rating = product.metafields.reviews.rating.value -%}
  {%- assign count  = product.metafields.reviews.count.value -%}
  {%- if rating %}
    <div class="rate"><b>★ {{ rating }}</b> · {{ count }} reviews</div>
  {%- endif %}

  <div class="pr">
    <strong>{{ product.price | money }}</strong>
    {%- if product.compare_at_price > product.price %}
      <s>{{ product.compare_at_price | money }}</s>
      {%- assign saving = product.compare_at_price | minus: product.price | times: 100 | divided_by: product.compare_at_price -%}
      <em>{{ saving }}% off</em>
    {%- endif %}
  </div>

  {%- if product.available %}
    <form action="/cart/add" method="post">
      <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">
      <button type="submit" class="btn btn-ghost btn-sm">Add to cart</button>
    </form>
  {%- else %}
    <button class="btn btn-ghost btn-sm" disabled>Sold out</button>
  {%- endif %}
</article>
```

---

### 5.3 Section 03 — Best-Selling Combos (`sections/combos.liquid`)

#### Liquid Structure
```
combos.liquid
├── {{ 'section-combos.css' | asset_url | stylesheet_tag }}
├── <section class="sec" id="combos">
│   ├── .panel-head (heading, subheading ← section settings)
│   ├── <div class="comborail">
│   │   └── {% for block in section.blocks %}
│   │       {% render 'combo-card', block: block %}
│   │       {% endfor %}
│   └── .swipecue
```

#### Schema Design
```json
{
  "name": "Best-selling combos",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Best selling combos" },
    { "type": "textarea", "id": "subheading", "label": "Subheading" }
  ],
  "blocks": [
    {
      "type": "combo",
      "name": "Combo card",
      "settings": [
        { "type": "product", "id": "product_1", "label": "Product 1" },
        { "type": "product", "id": "product_2", "label": "Product 2" },
        { "type": "product", "id": "product_3", "label": "Product 3 (optional)" },
        { "type": "text", "id": "title", "label": "Combo title", "default": "Kitchen essentials" },
        { "type": "text", "id": "save_label", "label": "You save label", "default": "You save ₹398" },
        { "type": "checkbox", "id": "is_hero", "label": "Highlight as best value", "default": false },
        { "type": "checkbox", "id": "show_flag", "label": "Show 'Most popular' flag", "default": false },
        { "type": "text", "id": "price", "label": "Bundle price", "default": "₹499" },
        { "type": "text", "id": "compare_price", "label": "Compare-at price", "default": "₹897" },
        { "type": "text", "id": "description", "label": "Includes description" },
        { "type": "url", "id": "cta_url", "label": "CTA URL" },
        { "type": "text", "id": "cta_label", "label": "CTA label", "default": "Shop bundle" }
      ]
    }
  ],
  "max_blocks": 8,
  "presets": [{ "name": "Best-selling combos" }]
}
```

#### Snippet: `combo-card.liquid`
Receives `block` and renders the `.combo` article with `.tray` (product stack) and `.body` (copy + price + CTA). Product images are rendered from `block.settings.product_1/2/3` using `product.featured_image`. The `+` separators between products are rendered only when multiple products exist.

---

### 5.4 Section 04 — Bundles (`sections/bundles.liquid`)

#### Liquid Structure
```
bundles.liquid
├── {{ 'section-bundles.css' | asset_url | stylesheet_tag }}
├── <section class="sec" id="bundles">
│   ├── .panel-head (heading, subheading ← section settings)
│   └── <div class="tiers">
│       └── {% for block in section.blocks %}
│           {% render 'bundle-tier', block: block %}
│           {% endfor %}
```

#### Schema Design
```json
{
  "name": "Bundles",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "One box. Every room." },
    { "type": "textarea", "id": "subheading", "label": "Subheading" }
  ],
  "blocks": [
    {
      "type": "tier",
      "name": "Bundle tier",
      "settings": [
        { "type": "text", "id": "tag", "label": "Tag label", "default": "Starter" },
        { "type": "number", "id": "quantity", "label": "Number of products", "default": 2 },
        { "type": "text", "id": "price", "label": "Bundle price", "default": "₹349" },
        { "type": "text", "id": "compare_price", "label": "Compare-at price", "default": "₹598" },
        { "type": "text", "id": "per_product_note", "label": "Per-product note", "default": "Flat ₹174 per product" },
        { "type": "textarea", "id": "features", "label": "Feature list (one per line)" },
        { "type": "checkbox", "id": "is_best", "label": "Mark as most popular", "default": false },
        { "type": "product", "id": "product_1", "label": "Thumbnail product 1" },
        { "type": "product", "id": "product_2", "label": "Thumbnail product 2" },
        { "type": "product", "id": "product_3", "label": "Thumbnail product 3" },
        { "type": "url", "id": "cta_url", "label": "CTA URL" },
        { "type": "text", "id": "cta_label", "label": "CTA label", "default": "Build this box" }
      ]
    }
  ],
  "max_blocks": 4,
  "presets": [{ "name": "Bundles" }]
}
```

#### Snippet: `bundle-tier.liquid`
- Feature list: `block.settings.features | newline_to_br` split into `<li>` items using `split: '<br />'`
- Product thumbnails: iterate `product_1`, `product_2`, `product_3` block settings, render `featured_image` at small size inside `.tierpix`
- `is_best: true` adds class `best` to the article

---

### 5.5 Section 05 — Reviews Rail (`sections/reviews-rail.liquid`)

#### Liquid Structure
```
reviews-rail.liquid
├── {{ 'section-reviews-rail.css' | asset_url | stylesheet_tag }}
├── <section class="sec revband" id="reviews">
│   ├── .revhead
│   │   ├── aggregate score ← section.settings.aggregate_score
│   │   └── total count ← section.settings.review_count
│   └── <div class="revrail">
│       <div class="revtrack">
│         {% for block in section.blocks %}
│           {% render 'review-card', block: block %}
│         {% endfor %}
│         {%- comment -%} Duplicate set for seamless infinite loop {%- endcomment -%}
│         {% for block in section.blocks %}
│           {% render 'review-card', block: block %}
│         {% endfor %}
│       </div>
│     </div>
```

> **Infinite loop trick**: The track is duplicated in Liquid (rendered twice), and the CSS animation runs for exactly 50% of the track width, then resets — creating a seamless loop without JS.

#### Schema Design
```json
{
  "name": "Reviews rail",
  "settings": [
    { "type": "text", "id": "aggregate_score", "label": "Aggregate score", "default": "4.8" },
    { "type": "text", "id": "review_count", "label": "Total review count", "default": "8,000+" }
  ],
  "blocks": [
    {
      "type": "review",
      "name": "Review card",
      "settings": [
        { "type": "text", "id": "title", "label": "Review headline" },
        { "type": "textarea", "id": "body", "label": "Review body" },
        { "type": "text", "id": "reviewer_name", "label": "Reviewer name" },
        { "type": "text", "id": "product_name", "label": "Product reviewed" },
        { "type": "range", "id": "stars", "min": 1, "max": 5, "step": 1, "label": "Star rating", "default": 5 }
      ]
    }
  ],
  "max_blocks": 12,
  "presets": [{ "name": "Reviews rail" }]
}
```

#### Snippet: `review-card.liquid`
- Stars: `{% for i in (1..block.settings.stars) %}★{% endfor %}`
- Pauses on hover via CSS: `.revrail:hover .revtrack { animation-play-state: paused }`

---

## 6. Metafield Definitions

Two metafield namespaces are required. Export these as JSON for the deliverable.

### 6.1 Product Reviews Metafields

| Namespace | Key | Type | Description |
|---|---|---|---|
| `reviews` | `rating` | `rating` | Aggregate star rating (0–5) |
| `reviews` | `count` | `number_integer` | Total review count |

These can be set by a review app (Okendo, Judge.me, Loox) automatically, or manually via the admin.

### 6.2 Product Badge Metafield (alternative to tag-based)

| Namespace | Key | Type | Description |
|---|---|---|---|
| `custom` | `pill_label` | `single_line_text_field` | Override pill label (e.g. "Best seller", "New", "Top rated") |

If `custom.pill_label` exists, it takes priority over the tag-based detection.

---

## 7. Theme Editor Compatibility

Every section and JS module must handle these Shopify theme editor events:

| Event | What to do |
|---|---|
| `shopify:section:load` | Re-run `Purelane.init()` to pick up newly added sections |
| `shopify:section:unload` | Remove event listeners attached by the unloaded section's JS |
| `shopify:section:reorder` | Call `Purelane.Scene.recalculate()` to rebuild section Y positions |
| `shopify:block:select` | Carousel: jump to the selected block's slide index |
| `shopify:block:deselect` | Carousel: resume auto-advance |

```js
// In purelane-animations.js
document.addEventListener('shopify:section:load',    () => Purelane.init());
document.addEventListener('shopify:section:reorder', () => Purelane.Scene.recalculate());
document.addEventListener('shopify:block:select',    e  => Purelane.HeroCarousel.goTo(e.detail.blockId));
document.addEventListener('shopify:block:deselect',  () => Purelane.HeroCarousel.resume());
```

---

## 8. Performance Strategy

| Concern | Solution |
|---|---|
| CSS delivery | Each section's CSS loaded only when the section is on the page, via `stylesheet_tag` inside the section file |
| JS delivery | Single `purelane-animations.js` loaded with `defer` attribute in `theme.liquid` |
| Images | `loading="lazy"` on all product images below the fold; `loading="eager"` on hero product image |
| Image sizing | `image_url: width: 400` for grid cards, `width: 600` for hero; Shopify CDN serves WebP automatically |
| Backdrop-filter | Removed from scroll-heavy card grids (combos, product grid, reviews); kept only on fixed/above-fold elements |
| `will-change` | Only on `.wl` water layers that actually animate; removed from static glass cards |
| Reduced motion | All CSS `@keyframes` and JS intervals check `prefers-reduced-motion: reduce` |
| LCP target | Hero section: product image is the LCP element — served eagerly with `fetchpriority="high"` |

---

## 9. Accessibility Contract

| Element | Requirement |
|---|---|
| Hero h1 | One `<h1>` per page; all other section headings use `<h2>` |
| Product images | `alt` text from `product.featured_image.alt` or product title fallback |
| Decorative SVGs | `aria-hidden="true"` preserved from prototype |
| Carousel dots | `aria-label="Show slide N"` on each dot button |
| Infinite marquee | `role="marquee"` on `.revrail`, paused on hover/focus-within via CSS |
| Focus states | `:focus-visible` outline uses `--accent` colour (already in prototype) |
| Sold-out button | `disabled` attribute; visually styled with reduced opacity |
| Cart count | `aria-label="Cart, {{ cart.item_count }} items"` on cart icon button |
| Add to cart form | `<form>` with hidden `name="id"` input; no JS required for baseline add |
| Reduced motion | All animations wrapped in `@media (prefers-reduced-motion: reduce)` — already exists in prototype; preserve it |

---

## 10. Build Order & Commit Plan

Build one section per commit. Each commit should leave the store in a working state.

```
Commit 1 — Foundation
  - Add purelane-base.css to assets
  - Link it once in theme.liquid
  - Add purelane-animations.js stub to assets

Commit 2 — Section 01: Hero
  - sections/hero.liquid (with schema)
  - assets/section-hero.css
  - Water SVG with namespaced IDs
  - Hero carousel JS in purelane-animations.js

Commit 3 — Section 02: Product Grid
  - sections/product-grid.liquid (with schema)
  - snippets/product-card.liquid
  - assets/section-product-grid.css

Commit 4 — Section 03: Best-Selling Combos
  - sections/combos.liquid (with schema)
  - snippets/combo-card.liquid
  - assets/section-combos.css

Commit 5 — Section 04: Bundles
  - sections/bundles.liquid (with schema)
  - snippets/bundle-tier.liquid
  - assets/section-bundles.css

Commit 6 — Section 05: Reviews Rail
  - sections/reviews-rail.liquid (with schema)
  - snippets/review-card.liquid
  - assets/section-reviews-rail.css

Commit 7 — Theme editor wiring
  - shopify:section:load / reorder / block:select events
  - Reveal observer re-init

Commit 8 — Product seeding & metafield definitions
  - 8+ products created in dev store
  - metafields.json exported

Commit 9 — QA pass
  - 375 px / 768 px / 1280 px viewport checks
  - Sold-out, no-image, long-title edge cases
  - Keyboard navigation pass
  - Lighthouse run (target: Performance ≥ 85)
```

---

## 11. Open Decisions (Require Confirmation Before Building)

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | Bundle CTA destination | A) Link to a collection page B) Link to a Shopify bundle app URL C) Schema URL setting | **C** — schema URL setting gives merchant full control |
| 2 | Review data source | A) Manual schema blocks B) Review app metafields (Okendo, Judge.me) | **A** for now; add metafield fallback when app is chosen |
| 3 | Cart behaviour on "Add to cart" | A) Full page reload B) AJAX drawer (Dawn built-in) | **B** — Dawn ships with `cart-notification.js`; use its existing API |
| 4 | Hero product images | A) Shopify product `featured_image` B) Custom metafield image (styled product shot) | **B** preferred — real product photos may not match the brand style; use a `custom.hero_image` metafield per product |
| 5 | Ticker bar | A) Global section B) Hardcoded in theme.liquid | **A** — make it a standalone section so the merchant can remove it |

---

*Architecture version 1.0 — based on `purelane-homepage.html` analysis and `PROBLEM_STATEMENT.md`.*
