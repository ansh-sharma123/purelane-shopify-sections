# Purelane — Shopify Dawn Migration
## Phase-wise Implementation Plan

> **References**: `PROBLEM_STATEMENT.md` · `architecture.md`
> **Theme**: Dawn (stock, unmodified) on Shopify Partner dev store
> **Sections in scope**: Hero · Product Grid · Best-selling Combos · Bundles · Reviews Rail

---

## Overview

```
Phase 0  →  Environment & repo setup
Phase 1  →  Foundation layer (tokens, base CSS, JS stub)
Phase 2  →  Section 01: Hero
Phase 3  →  Section 02: Product Grid
Phase 4  →  Section 03: Best-selling Combos
Phase 5  →  Section 04: Bundles
Phase 6  →  Section 05: Reviews Rail
Phase 7  →  Theme editor wiring
Phase 8  →  Metafields & product data
Phase 9  →  QA, accessibility & performance
Phase 10 →  Deliverables packaging
```

Each phase ends with a **git commit** and a **working store state**. Never commit broken code.

---

## Phase 0 — Environment & Repo Setup

### Objective
Have a clean, push-ready development environment before writing a single line of Shopify code.

### Tasks

#### 0.1 — Shopify Partner Account & Dev Store
- [ ] Log in to [partners.shopify.com](https://partners.shopify.com)
- [ ] Create a new **Development store** (type: "Build a new store")
- [ ] Store name: `purelane-dev` (or similar)
- [ ] Note the store URL and create a **staff account password** for the deliverable

#### 0.2 — Install Dawn Theme
- [ ] In the dev store admin → **Online Store → Themes**
- [ ] Install **Dawn** (the default free Shopify theme)
- [ ] Click **Duplicate** → rename the duplicate to `Purelane (Dev)`
- [ ] All edits go to the duplicate; the original Dawn stays untouched as a reference

#### 0.3 — GitHub Repository
- [ ] Create a new **public** GitHub repo: `purelane-shopify-sections`
- [ ] Clone the Dawn theme locally using Shopify CLI:
  ```bash
  npm install -g @shopify/cli @shopify/theme
  shopify theme pull --store purelane-dev.myshopify.com --theme "Purelane (Dev)"
  ```
- [ ] Initialise git and make first commit:
  ```bash
  git init
  git add .
  git commit -m "chore: initial Dawn theme pull"
  git remote add origin https://github.com/YOUR_USERNAME/purelane-shopify-sections.git
  git push -u origin main
  ```

#### 0.4 — Seed Products
Create at least 8 products in the dev store admin that suit the Purelane brand:

| # | Product title | Special condition | Tags to add |
|---|---|---|---|
| 1 | Foaming Kitchen Cleaner 500ml | Normal | `best-seller` |
| 2 | Tap Cleaner & Limescale Remover 500ml | Normal | `best-seller` |
| 3 | Natural Herbal Floor Cleaner 500ml | Normal | `best-seller` |
| 4 | Organic Dishwash Liquid Gel 500ml | Normal | — |
| 5 | Non-Toxic Toilet Cleaner 500ml | Normal | — |
| 6 | Gentle Hydrating Liquid Handwash 250ml | **Sold out** (set inventory to 0, enable "Continue selling" = OFF) | — |
| 7 | Washing Machine Cleaner & Descaler Tablets 8-pack | **No image** (skip media upload) | `new` |
| 8 | Purelane Complete Home Cleaning Bundle Pack — Kitchen, Bathroom, Laundry & Hands All-in-One | **Very long title** | `top-rated` |

- [ ] Set a **compare-at price** on each product (`₹299`, shown as `₹200` sale)
- [ ] Create a collection called **"All Products"** and add all 8
- [ ] Upload product images for products 1–6 and 8 (product 7 intentionally left without image)

#### 0.5 — Start Dev Server
```bash
shopify theme dev --store purelane-dev.myshopify.com --theme "Purelane (Dev)"
```

### ✅ Phase 0 Acceptance Criteria
- Dev store URL is accessible with a password
- GitHub repo has the initial Dawn commit
- All 8 products exist with correct special conditions
- `shopify theme dev` runs without errors
- **Commit**: `chore: dev store setup and product seeding`

---

## Phase 1 — Foundation Layer

### Objective
Establish the shared CSS token system and the JS module skeleton that every section will depend on. No section-specific code yet.

### Tasks

#### 1.1 — Create `assets/purelane-base.css`
Extract the **V2 light palette only** from `purelane-homepage.html` lines 641–823. Delete V1 dark palette (lines 12–633) entirely.

File must contain:
- [ ] `:root` with all CSS custom properties (V2 only)
- [ ] Reset styles (`*, html, body`)
- [ ] Typography classes: `.d1`, `.d2`, `.d3`, `.d4`, `.lede`, `.body-s`, `.kicker`
- [ ] Layout utility: `.wrap`
- [ ] Glass system: `.glass`, `.glass-2` (with correct V2 overrides)
- [ ] Button system: `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-sm`
- [ ] Reveal animation: `.rv`, `.rv.in`, `.rv-d1` through `.rv-d5`
- [ ] Rule divider: `.rule`
- [ ] `@media (prefers-reduced-motion: reduce)` block — disable all animations and transitions

```css
/* Example token block */
:root {
  --ink: #f4f0fb;
  --paper: #241a3d;
  --paper-2: rgba(36,26,61,.78);
  --paper-3: rgba(36,26,61,.56);
  --accent: #b8701c;
  --accent-2: #c9761d;
  --surface: #17102b;
  --brand: #4b3a8f;
  --g-bg: linear-gradient(158deg, rgba(255,255,255,.80), rgba(236,230,247,.56) 58%, rgba(222,212,240,.50));
  --g-line: rgba(75,58,143,.16);
  --g-shadow: 0 22px 54px rgba(58,44,112,.13);
  --g-inset: inset 0 1px 0 rgba(255,255,255,.92);
  --r: 26px;
  --r-sm: 16px;
  --maxw: 1180px;
  --sec-y: 34px;
  --ease: cubic-bezier(.2,.7,.2,1);
}
```

#### 1.2 — Link `purelane-base.css` in `layout/theme.liquid`
Add exactly **one** stylesheet link inside `<head>`, before the closing `</head>`:
```liquid
{{ 'purelane-base.css' | asset_url | stylesheet_tag }}
```

#### 1.3 — Create `assets/purelane-animations.js` (stub)
```js
// purelane-animations.js
// Purelane animation modules — stub (filled section by section)

const Purelane = (() => {

  const Scene = {
    init() {},
    recalculate() {}
  };

  const Reveal = {
    init() {}
  };

  const HeroCarousel = {
    init() {},
    goTo(blockId) {},
    resume() {}
  };

  const Rotator = {
    init() {}
  };

  function init() {
    Scene.init();
    Reveal.init();
    HeroCarousel.init();
    Rotator.init();
  }

  document.addEventListener('shopify:section:load',    () => init());
  document.addEventListener('shopify:section:reorder', () => Scene.recalculate());
  document.addEventListener('shopify:block:select',    e  => HeroCarousel.goTo(e.detail?.blockId));
  document.addEventListener('shopify:block:deselect',  () => HeroCarousel.resume());

  return { init, Scene, HeroCarousel };
})();

document.addEventListener('DOMContentLoaded', () => Purelane.init());
```

#### 1.4 — Link `purelane-animations.js` in `layout/theme.liquid`
```liquid
<script src="{{ 'purelane-animations.js' | asset_url }}" defer></script>
```

#### 1.5 — Verify
- [ ] Visit the dev store — no console errors
- [ ] `purelane-base.css` loads in Network tab
- [ ] `purelane-animations.js` loads with `defer`

### ✅ Phase 1 Acceptance Criteria
- Only V2 CSS palette is active — no dark background on any page
- No JS errors in console
- `.glass`, `.btn-primary` classes render correctly on any existing Dawn element
- **Commit**: `feat: foundation layer — base CSS tokens and JS module stub`

---

## Phase 2 — Section 01: Hero

### Objective
Build the full hero section: animated water background, product stage carousel with 3 slides, CTA buttons, badge rail — all merchant-editable.

### Tasks

#### 2.1 — Create `assets/section-hero.css`
Extract and scope all hero CSS from the prototype:
- [ ] `.scenes`, `.scene`, `.s1`–`.s4` (background gradients)
- [ ] `.water`, `.wl`, `.wl-a`, `.wl-b`, `.wl-c`, `.wl-s` (water layers)
- [ ] All `@keyframes`: `drift-a`, `drift-b`, `shaft-sway`, `surface`, `rise`
- [ ] `.bub`, `.vig`
- [ ] `.hero`, `.hero-grid`, `.hero-copy`, `.hero-cta`, `.hero-prod`
- [ ] `.hstage`, `.hslide`, `.hp`, `.hs1`, `.hs2`, `.hs3`
- [ ] `.ptag` (price flag)
- [ ] `.hdots` (carousel dots)
- [ ] `.badges`, `.badge`, `.badgestrip` (trust badges)
- [ ] All breakpoints (`@media (max-width: 900px)`, etc.)
- [ ] **Remove** `backdrop-filter` from `.scenes` (it's a background div, not a card)

#### 2.2 — Create `sections/hero.liquid`

Structure:
```
1. {{ 'section-hero.css' | asset_url | stylesheet_tag }}
2. .scenes div (water background — IDs namespaced with section.id)
3. <section class="hero" data-scene="1">
   a. .badges (3 badge items from schema settings)
   b. .hero-copy (h1, p.lede, .hero-cta from schema settings)
   c. .badgestrip (mobile version of badges)
   d. .hero-prod > .hstage
      - {% for block in section.blocks where block.type == 'slide' %}
        .hslide with product images and .ptag from block settings
      - {% endfor %}
   e. .hdots (one button per slide block)
```

**SVG ID namespacing** — every `id=` and `url(#...)` reference in the water SVGs:
```liquid
{%- assign sid = section.id -%}
<!-- In SVG: -->
<filter id="wf-{{ sid }}">
<!-- In path: -->
filter="url(#wf-{{ sid }})"
```

**Schema** (see `architecture.md §5.1` for full JSON):
- Section settings: `heading`, `subheading`, `cta_primary_label/url`, `cta_secondary_label/url`, `badge_1/2/3_label`
- Block type `slide`: `product_1`, `product_2`, `product_3`, `price_label`, `saving_badge`

**Product image rendering in slides**:
```liquid
{%- assign prod = block.settings.product_1 -%}
{%- if prod != blank %}
  <span class="hp a d1"
    style="background-image: url('{{ prod.featured_image | image_url: width: 600 }}')"
    role="img"
    aria-label="{{ prod.title | escape }}">
  </span>
{%- endif %}
```

#### 2.3 — Implement `Purelane.Scene` in `purelane-animations.js`
```js
const Scene = {
  sections: [],
  init() {
    this.sections = [...document.querySelectorAll('[data-scene]')].map(el => ({
      el, scene: el.dataset.scene, top: el.getBoundingClientRect().top + scrollY
    }));
    window.addEventListener('scroll', () => this._onScroll(), { passive: true });
    this._onScroll();
  },
  recalculate() {
    this.sections = [...document.querySelectorAll('[data-scene]')].map(el => ({
      el, scene: el.dataset.scene, top: el.getBoundingClientRect().top + scrollY
    }));
  },
  _onScroll() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mid = scrollY + innerHeight / 2;
    let current = this.sections[0];
    for (const s of this.sections) { if (s.top <= mid) current = s; }
    const sceneEl = document.querySelector('#scenes-' + current.el.closest('[data-section-id]')?.dataset.sectionId);
    if (sceneEl) sceneEl.dataset.d = current.scene;
  }
};
```

#### 2.4 — Implement `Purelane.Reveal` in `purelane-animations.js`
```js
const Reveal = {
  observer: null,
  init() {
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { threshold: 0.12 });
    document.querySelectorAll('.rv').forEach(el => this.observer.observe(el));
  }
};
```

#### 2.5 — Implement `Purelane.HeroCarousel` in `purelane-animations.js`
- [ ] On init: find all `.hslide` elements, activate first, start 3 s interval
- [ ] Interval pauses if `prefers-reduced-motion`, `document.hidden`, or `Shopify.designMode`
- [ ] Dot clicks: clear interval, switch slide, restart interval
- [ ] `goTo(blockId)` and `resume()` methods for theme editor

#### 2.6 — Add section to `templates/index.json`
Add `hero` to the section order array in `index.json`.

#### 2.7 — Verify
- [ ] Hero renders correctly at 375 px, 768 px, 1280 px
- [ ] Water animation plays (check reduced-motion is OFF for testing)
- [ ] Carousel advances automatically and responds to dot clicks
- [ ] Price tags appear on each slide
- [ ] Badge rail appears on desktop; badge strip appears on mobile
- [ ] Schema settings are editable in theme editor without errors

### ✅ Phase 2 Acceptance Criteria
- Hero is pixel-accurate to prototype at all tested widths
- No duplicate SVG `id` attributes in page source (`View Source` and check)
- Carousel pauses when `prefers-reduced-motion: reduce` is set in OS
- All 3 slide blocks are configurable via theme editor
- **Commit**: `feat: section 01 — hero with animated background and product carousel`

---

## Phase 3 — Section 02: Product Grid

### Objective
Build the shop grid that loops over a real Shopify collection, renders product cards using a shared snippet, and handles all edge cases (sold out, no image, long title).

### Tasks

#### 3.1 — Create `assets/section-product-grid.css`
- [ ] `.shelf` grid (2-col mobile → 4-col desktop)
- [ ] `.card`, `.card:hover` (lift effect)
- [ ] `.card .shot`, `.card .shot .pimg` (image container, 150 px height)
- [ ] `.card .pill` (absolute-positioned label badge)
- [ ] `.card h4` (product title, capped with `-webkit-line-clamp: 2`)
- [ ] `.card .rate`, `.card .pr`, `.card .pr strong`, `.card .pr s`, `.card .pr em`
- [ ] `.card .btn` (full-width)
- [ ] `.no-image` fallback placeholder
- [ ] `.card .sold-out-badge`
- [ ] All breakpoints

#### 3.2 — Create `snippets/product-card.liquid`
Full implementation per `architecture.md §5.2`:
- [ ] Pill label detection: check `product.metafields.custom.pill_label` first, then tags (`best-seller`, `new`, `top-rated`)
- [ ] Image: `product.featured_image | image_url: width: 400` with `loading="lazy"`; fallback if no image
- [ ] Title: `{{ product.title }}` — long titles handled by CSS `line-clamp`
- [ ] Review rating: from `product.metafields.reviews.rating` / `reviews.count`; hidden if not set
- [ ] Price: `product.price | money`; compare-at and discount % if applicable
- [ ] Add to cart: `<form action="/cart/add">` for available products; disabled button for sold-out
- [ ] `{{ block.shopify_attributes }}` on the article for theme editor targeting

#### 3.3 — Create `sections/product-grid.liquid`
- [ ] Load `section-product-grid.css`
- [ ] Section heading and subheading from schema settings
- [ ] Collection picker in schema
- [ ] Loop: `{% for product in collections[section.settings.collection].products limit: section.settings.product_limit %}`
- [ ] Render `product-card` snippet for each product

**Schema**:
```json
{
  "name": "Product grid",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Loved by 30,000 homes" },
    { "type": "text", "id": "subheading", "label": "Subheading" },
    { "type": "collection", "id": "collection", "label": "Collection" },
    { "type": "range", "id": "product_limit", "min": 2, "max": 12, "step": 2, "label": "Products to show", "default": 8 }
  ],
  "presets": [{ "name": "Product grid" }]
}
```

#### 3.4 — Add section to `templates/index.json`

#### 3.5 — Verify
- [ ] Grid shows 8 real products from the "All Products" collection
- [ ] Sold-out product (product 6) shows disabled "Sold out" button
- [ ] No-image product (product 7) shows the fallback placeholder, not a broken image
- [ ] Long-title product (product 8) truncates cleanly at 2 lines
- [ ] Discount % calculation is correct
- [ ] "Add to cart" form submits and cart count updates (Dawn's built-in cart drawer opens)

### ✅ Phase 3 Acceptance Criteria
- Grid matches prototype layout pixel-accurately
- All 3 edge cases render without layout breakage
- No hardcoded product data anywhere in the section or snippet
- `product.price | money` format is used throughout — no raw number strings
- **Commit**: `feat: section 02 — product grid with collection loop and edge case handling`

---

## Phase 4 — Section 03: Best-Selling Combos

### Objective
Build the horizontally-scrolling combo rail where each card is a schema block with product pickers.

### Tasks

#### 4.1 — Create `assets/section-combos.css`
- [ ] `.comborail` (horizontal scroll container, `scroll-snap-type: x mandatory`, no scrollbar, mask fade edges)
- [ ] `.combo` (fixed-width card `flex: 0 0 302px`, snap align)
- [ ] `.combo .tray` (product stack area)
- [ ] `.combo .save`, `.combo .flag` (labels)
- [ ] `.stack`, `.stack .it`, `.stack .plus`
- [ ] `.combo .body`, `.combo .body h3`, `.combo .cnt`
- [ ] `.combo .prow`, `.combo .fine`
- [ ] `.combo.hero-combo` (highlighted border variant)
- [ ] `.swipecue`, `.railnote`
- [ ] Responsive: narrower card on mobile (`flex: 0 0 268px`)
- [ ] **No `backdrop-filter`** on `.combo` — use opaque `background` instead

#### 4.2 — Create `snippets/combo-card.liquid`
Receives `block`. Renders:
- [ ] `.combo.glass` article with `{{ block.shopify_attributes }}`
- [ ] `.tray`: iterates `product_1`, `product_2`, `product_3` from block settings — for each non-blank product, renders `featured_image` inside `.stack .it` with a `+` separator between
- [ ] Flag badge if `block.settings.show_flag == true`
- [ ] Hero highlight class if `block.settings.is_hero == true`
- [ ] `.body`: title, product count, description, price row, fine print, CTA button

```liquid
{%- assign products = '' | split: '' -%}
{%- for i in (1..3) -%}
  {%- assign key = 'product_' | append: i -%}
  {%- assign p = block.settings[key] -%}
  {%- if p != blank -%}
    {%- assign products = products | push: p -%}
  {%- endif -%}
{%- endfor -%}
```

#### 4.3 — Create `sections/combos.liquid`
- [ ] Load `section-combos.css`
- [ ] Panel head (heading, subheading from section settings)
- [ ] `.comborail` containing block loop: `{% for block in section.blocks %} {% render 'combo-card', block: block %} {% endfor %}`
- [ ] `.swipecue` hint below rail

**Schema**: see `architecture.md §5.3`

#### 4.4 — Add section to `templates/index.json`

#### 4.5 — Verify
- [ ] Rail scrolls horizontally; snap stops at each card
- [ ] Scrollbar is hidden on all browsers
- [ ] Fade mask at left/right edges renders
- [ ] Product images in stack are real Shopify product images
- [ ] `hero-combo` highlighted card has amber border
- [ ] Adding/removing block in theme editor updates the rail without errors

### ✅ Phase 4 Acceptance Criteria
- Horizontal scroll matches prototype behaviour and spacing
- Each combo card is independently configurable in the theme editor
- No inline SVG product illustrations — all images from product picker
- **Commit**: `feat: section 03 — best-selling combos horizontal scroll rail`

---

## Phase 5 — Section 04: Bundles

### Objective
Build the 3-tier bundle section where each tier is a schema block with quantity, price, features, and product thumbnails.

### Tasks

#### 5.1 — Create `assets/section-bundles.css`
- [ ] `.tiers` (3-col grid on desktop, 1-col on mobile)
- [ ] `.tier`, `.tier:hover` (lift)
- [ ] `.tier .tag` (amber pill label)
- [ ] `.tier .qty` (large number, `font-size: 52px`)
- [ ] `.tier .price`, `.tier .price s`
- [ ] `.tier ul`, `.tier li`, `.tier li svg`
- [ ] `.tier.best` (highlighted border for most popular)
- [ ] `.tierpix` (product thumbnail strip inside tier)
- [ ] `.tierpix .pimg`

#### 5.2 — Create `snippets/bundle-tier.liquid`
Receives `block`. Renders:
- [ ] Article with class `glass tier` + `best` if `block.settings.is_best`
- [ ] `.tag` label
- [ ] `.tierpix`: iterate `product_1/2/3` from block settings, render small product images
- [ ] `.qty` number + "Products" label
- [ ] `.price` with compare-at strikethrough
- [ ] Per-product note
- [ ] Feature list: split `block.settings.features` by newlines into `<li>` items
  ```liquid
  {%- assign features = block.settings.features | newline_to_br | split: '<br />' -%}
  {%- for feature in features -%}
    {%- if feature != blank -%}
      <li>{% render 'icon-check' %} {{ feature }}</li>
    {%- endif -%}
  {%- endfor -%}
  ```
- [ ] CTA button: primary style if `is_best`, ghost style otherwise

#### 5.3 — Create `sections/bundles.liquid`
- [ ] Load `section-bundles.css`
- [ ] Panel head with glass card wrapper (matches prototype)
- [ ] `.tiers` loop through blocks

**Schema**: see `architecture.md §5.4`

#### 5.4 — Add section to `templates/index.json`

#### 5.5 — Verify
- [ ] 3 tiers render in a 3-col grid on desktop, stacked on mobile
- [ ] "Most popular" tier has amber border highlight
- [ ] Feature list renders as `<li>` items from the multiline textarea
- [ ] Product thumbnails in `.tierpix` are real product images
- [ ] CTA buttons link to the URL configured in schema

### ✅ Phase 5 Acceptance Criteria
- Bundles section matches prototype tier card layout exactly
- Feature list is merchant-editable (one item per line in textarea)
- Product count, price, compare-at — all from schema blocks, zero hardcoding
- **Commit**: `feat: section 04 — bundles with schema-driven tier cards`

---

## Phase 6 — Section 05: Reviews Rail

### Objective
Build the infinite-scrolling review marquee with merchant-editable cards (blocks) and aggregate score settings.

### Tasks

#### 6.1 — Create `assets/section-reviews-rail.css`
- [ ] `.revband` (section padding)
- [ ] `.revhead` (flex row with star, score, count)
- [ ] `.revhead .agg`, `.revhead .st`
- [ ] `.revrail` (overflow hidden, mask fade on left/right)
- [ ] `.revtrack` (flex row, `width: max-content`, `animation: marq 52s linear infinite`)
- [ ] `.revrail:hover .revtrack`, `.revrail:focus-within .revtrack` (pause animation)
- [ ] `@keyframes marq` (`translateX(0)` → `translateX(-50%)`)
- [ ] `.rcard` (fixed width `284px`)
- [ ] `.rcard .st`, `.rcard h5`, `.rcard p`, `.rcard .who`
- [ ] Reduced motion: `@media (prefers-reduced-motion: reduce) { .revtrack { animation: none } }`

#### 6.2 — Create `snippets/review-card.liquid`
Receives `block`. Renders:
- [ ] Stars: `{%- for i in (1..block.settings.stars) -%}★{%- endfor -%}`
- [ ] Headline, body, reviewer name, product name
- [ ] Verified checkmark SVG next to name

#### 6.3 — Create `sections/reviews-rail.liquid`
- [ ] Load `section-reviews-rail.css`
- [ ] `.revhead`: aggregate score and count from section settings
- [ ] `.revrail > .revtrack`: render all blocks **twice** (Liquid loop × 2) for seamless infinite loop
  ```liquid
  <div class="revtrack">
    {%- for block in section.blocks -%}
      {%- render 'review-card', block: block -%}
    {%- endfor -%}
    {%- comment -%} Duplicate for seamless loop {%- endcomment -%}
    {%- for block in section.blocks -%}
      {%- render 'review-card', block: block -%}
    {%- endfor -%}
  </div>
  ```
- [ ] `role="marquee"` on `.revrail` for accessibility
- [ ] `aria-label="Customer reviews"` on `.revrail`

**Schema**: see `architecture.md §5.5`

#### 6.4 — Add section to `templates/index.json`

#### 6.5 — Verify
- [ ] Reviews scroll infinitely with no visible jump/reset
- [ ] Animation pauses on hover
- [ ] Animation is disabled under `prefers-reduced-motion`
- [ ] Aggregate score and count are editable in theme editor
- [ ] Adding a new review block appears in the rail immediately (theme editor)

### ✅ Phase 6 Acceptance Criteria
- Infinite loop is seamless (no gap or jump at transition point)
- All copy in every review card comes from schema blocks — nothing hardcoded
- Rail is keyboard navigable (focus-within pause works)
- **Commit**: `feat: section 05 — reviews rail with infinite marquee and schema blocks`

---

## Phase 7 — Theme Editor Wiring

### Objective
Ensure every section survives being added, removed, or reordered in the Shopify theme editor without breaking animations, reveals, or the scene system.

### Tasks

#### 7.1 — Scene recalculation on reorder
```js
document.addEventListener('shopify:section:reorder', () => {
  Purelane.Scene.recalculate();
});
```

#### 7.2 — Reveal observer re-init on section load
```js
document.addEventListener('shopify:section:load', () => {
  // Re-observe any new .rv elements in the newly loaded section
  document.querySelectorAll('.rv:not(.in)').forEach(el => {
    Purelane.Reveal.observer?.observe(el);
  });
});
```

#### 7.3 — Carousel block select/deselect
```js
document.addEventListener('shopify:block:select', (e) => {
  const slide = document.querySelector(`[data-block-id="${e.detail.blockId}"]`);
  if (slide?.classList.contains('hslide')) {
    const idx = [...slide.parentNode.children].indexOf(slide);
    Purelane.HeroCarousel.goTo(idx);
  }
});

document.addEventListener('shopify:block:deselect', () => {
  Purelane.HeroCarousel.resume();
});
```

#### 7.4 — Carousel: pause in design mode
```js
const HeroCarousel = {
  init() {
    if (window.Shopify?.designMode) return; // Don't auto-advance in editor
    // ... rest of init
  }
};
```

#### 7.5 — Test in theme editor
- [ ] Add a new Hero block → carousel gains a new slide, no errors
- [ ] Remove a combo block → rail updates, no errors
- [ ] Reorder two sections in the editor → scroll scene re-calculates correctly
- [ ] Click a review block in the editor → card is visible in viewport

### ✅ Phase 7 Acceptance Criteria
- All 5 sections can be added, removed, and reordered without console errors
- Carousel does not auto-advance when theme editor is active
- Reveal animations trigger correctly on sections added dynamically
- **Commit**: `feat: theme editor wiring — section lifecycle event handlers`

---

## Phase 8 — Metafields & Product Data

### Objective
Define and export metafield definitions; tag products correctly; verify all data surfaces in the sections.

### Tasks

#### 8.1 — Create metafield definitions in Shopify admin
Navigate to **Settings → Custom data → Products** and add:

| Namespace & key | Type | Name |
|---|---|---|
| `reviews.rating` | Rating | Review rating |
| `reviews.count` | Integer | Review count |
| `custom.pill_label` | Single line text | Pill label override |

#### 8.2 — Populate metafields on products
For each product, add:
- [ ] `reviews.rating`: e.g. `4.8`
- [ ] `reviews.count`: e.g. `237`
- [ ] `custom.pill_label` (optional override, e.g. `Top rated`)

#### 8.3 — Tag products correctly
- [ ] Products 1–3: tag `best-seller`
- [ ] Product 7: tag `new`
- [ ] Product 8: tag `top-rated` (or set `custom.pill_label` to "Top rated")

#### 8.4 — Export metafield definitions
In **Settings → Custom data**, export all definitions as JSON.
Save as `metafields.json` in the repo root.

#### 8.5 — Verify metafields surface in sections
- [ ] Product grid shows star rating below product title
- [ ] Product grid shows correct pill labels from tags or metafield override
- [ ] Discount % renders from `compare_at_price` vs `price`

### ✅ Phase 8 Acceptance Criteria
- All 8 products have `reviews.rating` and `reviews.count` set
- Product cards show correct pill labels
- `metafields.json` is committed to the repo
- **Commit**: `feat: metafield definitions and product data setup`

---

## Phase 9 — QA, Accessibility & Performance

### Objective
Validate the complete homepage against the quality bar from the problem statement: pixel-accuracy, accessibility, performance, and all edge cases.

### Tasks

#### 9.1 — Viewport QA
Test each of the 5 sections at three widths:

| Width | Breakpoint label | Test method |
|---|---|---|
| 375 px | Mobile S | Chrome DevTools device emulation |
| 768 px | Tablet | Chrome DevTools |
| 1280 px | Desktop | Normal browser window |

Checklist per section per width:
- [ ] No horizontal overflow
- [ ] No text truncation that wasn't in the prototype
- [ ] Correct grid columns (2-col → 4-col for product grid)
- [ ] Combo rail scrolls correctly on touch (768 px)
- [ ] Hero badges switch between desktop rail and mobile strip at 900 px

#### 9.2 — Edge Case QA

| Case | Expected behaviour |
|---|---|
| Sold-out product (product 6) | "Sold out" button, disabled, not greyed-out placeholder |
| No-image product (product 7) | Neutral placeholder background, no broken `<img>` tag |
| Long-title product (product 8) | Title clamps at 2 lines, card height stays consistent |
| Empty collection | Product grid shows no cards — add a fallback message: "No products found." |
| Combo block with only 2 products | Stack renders 2 products + correct `+` separator, no empty third slot |
| Bundle block with no features text | Feature `<ul>` is empty/hidden, layout doesn't collapse |

#### 9.3 — Accessibility Audit

Manual checks:
- [ ] Tab through the entire page — every interactive element is reachable
- [ ] Focus states are visible (amber outline on all buttons and links)
- [ ] Carousel: keyboard users can navigate dots with arrow/Enter keys
- [ ] Review marquee pauses on keyboard focus (`focus-within`)
- [ ] All product images have non-empty `alt` attributes
- [ ] Heading hierarchy: one `<h1>` (hero), all section headings are `<h2>`, card titles are `<h4>`
- [ ] Form labels: "Add to cart" button is inside a `<form>` with a hidden `variant_id` input

Run axe DevTools or Lighthouse accessibility audit — target **score ≥ 90**.

#### 9.4 — Reduced Motion
- [ ] Enable "Reduce motion" in OS accessibility settings
- [ ] Verify: water animation stops, review marquee stops, reveal animations don't play, hero carousel does not auto-advance

#### 9.5 — Performance Audit
Run Lighthouse on the homepage in a Chrome incognito window:

| Metric | Target |
|---|---|
| Performance | ≥ 85 |
| Accessibility | ≥ 90 |
| Best Practices | ≥ 90 |
| SEO | ≥ 90 |

**If performance < 85, apply these fixes in order:**
1. Confirm `purelane-animations.js` has `defer` attribute
2. Remove `backdrop-filter` from any below-fold cards that still have it
3. Confirm hero product image has `fetchpriority="high"` and `loading="eager"`
4. Confirm all other images have `loading="lazy"` and explicit `width`/`height`
5. Check for any remaining `will-change: transform` on static elements and remove

#### 9.6 — Cross-browser Check
- [ ] Chrome (latest)
- [ ] Firefox (latest) — check `backdrop-filter` has `-webkit-` prefix
- [ ] Safari (iOS) — check scroll snapping on combo rail and `svh` units in hero

### ✅ Phase 9 Acceptance Criteria
- All 5 sections render correctly at 375 px, 768 px, 1280 px
- All 6 edge cases handled without layout breakage
- Lighthouse Performance ≥ 85, Accessibility ≥ 90
- Zero broken `<img>` tags, zero `id` attribute duplicates in page source
- Reduced motion disables all animations
- **Commit**: `fix: QA pass — edge cases, accessibility and performance`

---

## Phase 10 — Deliverables Packaging

### Objective
Package and write all 5 required deliverables for submission.

### Tasks

#### 10.1 — Dev Store URL & Password
- [ ] Set a store password in **Online Store → Preferences → Password protection**
- [ ] Note the URL and password

#### 10.2 — GitHub Repo
- [ ] Ensure all commits are pushed to `main`
- [ ] Confirm commit history shows section-by-section progress (one commit per phase minimum)
- [ ] Repo is public

#### 10.3 — Metafield Definitions Export
- [ ] `metafields.json` is in the repo root
- [ ] Confirm it covers `reviews.rating`, `reviews.count`, `custom.pill_label`

#### 10.4 — Build Notes (`BUILD_NOTES.md`)
Document the following:

**What you flagged in the original file:**
- Two `:root` palette blocks (V1 dark + V2 light) — only V2 shipped
- Duplicate SVG `id` attributes (`wf`, `wf2`, `g`, `cg`) — namespaced with `section.id`
- `backdrop-filter` on every scrolling card — removed from below-fold elements
- Base64-encoded product images as CSS variables — replaced with Shopify media
- All prices and copy hardcoded in HTML — moved to schema settings/blocks
- JS relies on hardcoded class names for product types — replaced with Liquid-driven data attributes

**What you changed and why:**
- Removed V1 dark CSS entirely (not hidden) — dead code creates maintenance risk
- Replaced `<button>` add-to-cart with `<form action="/cart/add">` — baseline cart works without JS
- Moved JS from `<script>` block to deferred asset — prevents render blocking
- Wrapped all JS in IIFE namespace — prevents Dawn's own JS from conflicting

**What you'd do with more time:**
- Wire review sections to a real review app (Okendo / Judge.me metafields auto-populated)
- Build the ticker bar and nav as separate sections for full merchant control
- Add a bundle builder interaction (product selector that updates the cart bundle)
- Set up a CI/CD pipeline with `shopify theme push` on merge to `main`

#### 10.5 — AI Workflow Notes (`AI_WORKFLOW_NOTES.md`)
Document:
- What you delegated to AI (CSS extraction, schema JSON generation, SVG ID namespacing)
- Where it failed (AI hallucinated Shopify Liquid syntax — always verify against official docs)
- What you'd systematise (prompt templates for schema generation, a section scaffolding script)

#### 10.6 — Final Push
```bash
git add .
git commit -m "docs: build notes, AI workflow notes and metafield export"
git push
```

### ✅ Phase 10 Acceptance Criteria
- All 5 deliverables are ready
- Repo is public with full commit history
- Store URL + password noted and accessible
- **Commit**: `docs: deliverables — build notes, AI workflow notes, metafield export`

---

## Summary Table

| Phase | Output files | Git commit tag |
|---|---|---|
| 0 | Products, store setup | `chore: dev store setup and product seeding` |
| 1 | `purelane-base.css`, `purelane-animations.js` (stub) | `feat: foundation layer` |
| 2 | `hero.liquid`, `section-hero.css`, Scene + Reveal + Carousel JS | `feat: section 01 — hero` |
| 3 | `product-grid.liquid`, `product-card.liquid`, `section-product-grid.css` | `feat: section 02 — product grid` |
| 4 | `combos.liquid`, `combo-card.liquid`, `section-combos.css` | `feat: section 03 — combos` |
| 5 | `bundles.liquid`, `bundle-tier.liquid`, `section-bundles.css` | `feat: section 04 — bundles` |
| 6 | `reviews-rail.liquid`, `review-card.liquid`, `section-reviews-rail.css` | `feat: section 05 — reviews rail` |
| 7 | `purelane-animations.js` (full) | `feat: theme editor wiring` |
| 8 | `metafields.json`, product tags | `feat: metafield definitions and product data` |
| 9 | Bug fixes, CSS tweaks | `fix: QA pass` |
| 10 | `BUILD_NOTES.md`, `AI_WORKFLOW_NOTES.md` | `docs: deliverables` |

---

*Implementation Plan v1.0 — derived from `PROBLEM_STATEMENT.md` and `architecture.md`*
