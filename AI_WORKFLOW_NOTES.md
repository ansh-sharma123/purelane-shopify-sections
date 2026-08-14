# Purelane — Shopify Dawn Migration: AI Workflow Notes

## Overview
This document outlines the human-AI collaborative process utilized to migrate the `purelane-homepage.html` prototype into modular Shopify Dawn sections, documenting task delegation, edge-case failures, and systematization strategies for future storefront migrations.

---

## 1. Delegated Tasks

* **CSS Extraction & Token Consolidation**: AI extracted lines 641–823 of the original CSS to establish `assets/purelane-base.css`, eliminating dark mode V1 rules and organizing CSS custom properties into standard design tokens.
* **Schema JSON Generation**: Automatically generated Shopify section schema JSON definitions for `hero`, `product-grid`, `combos`, `bundles`, and `reviews-rail`, mapping block settings to appropriate Liquid inputs (`product`, `collection`, `text`, `range`, `textarea`).
* **SVG ID Namespacing**: Automated search-and-replace to namespace inline SVG IDs with `{{ section.id }}` across water filters and gradients to eliminate duplicate ID DOM conflicts.
* **Liquid Snippet Modularization**: Created snippet templates (`product-card.liquid`, `combo-card.liquid`, `bundle-tier.liquid`, `review-card.liquid`) to keep section files clean and adhere to DRY principles.

---

## 2. Failures & Edge Cases Handled

* **Lighthouse Target Audit Context**: The initial `dd.json` audit targeted the Shopify Admin panel (`admin.shopify.com`), producing irrelevant admin JS asset warnings. The analysis was adjusted to focus strictly on storefront liquid templates and asset optimization.
* **Liquid Syntax Edge Cases**: AI initially assumed fixed variable names for metafields. Corrected syntax to use `.value` accessors (e.g., `product.metafields.custom.review_rating.value`).
* **Hardcoded Image Fallbacks**: AI missed handling products without uploaded images. Added defensive checks (`{% if product.featured_image %}`) with a styled placeholder (`.no-image`) to prevent broken `<img>` tags.
* **Infinite Marquee Duplication**: AI duplicated markup statically in section HTML. Converted to a clean two-pass Liquid block loop inside `.revtrack` for seamless CSS marquee looping.

---

## 3. Systematization for Scale

To repeat this workflow across 20+ theme migration projects efficiently:

1. **Scaffolding CLI Script**: Build a lightweight CLI tool to scaffold Liquid section/snippet boilerplate and section stylesheets directly from design token specifications.
2. **Schema Prompt Library**: Maintain standardized prompt templates for section schema generation ensuring preset blocks, default settings, and accessibility attributes are included out-of-the-box.
3. **Automated Audit Pipeline**: Integrate `@shopify/theme-check` and headless Lighthouse tests directly into a git pre-commit hook to catch unnamespaced SVG IDs or missing image dimension attributes prior to code push.
