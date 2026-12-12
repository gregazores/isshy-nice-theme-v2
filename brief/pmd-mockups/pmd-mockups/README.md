# PMD Beauty theme mockups

Six linked mockup pages and a brand guide for the rebuilt PMD Beauty Shopify theme. Plain HTML, CSS and vanilla JavaScript; no frameworks, libraries or third-party scripts (Google Fonts only).

## Open it

Page transitions (cross-document View Transitions) need the pages served from the same origin, so run a tiny local server from this folder:

```
python3 -m http.server 8000
```

then open http://localhost:8000/index.html in Chrome or Edge. Opening the files directly (file://) works for everything except the page transitions.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Home |
| `collection.html` | Collection (Best sellers): filters, sort, load more, shelves, compare tray |
| `blog.html` | The #BrilliantConfidence Report |
| `article.html` | How to define your jawline with at-home tools and massage |
| `product.html` | PMD Wave Pro |
| `sections.html` | Section library (competitor-inspired patterns) |
| `brand-guide.html` | Living brand guide for people |
| `docs/BRAND_GUIDE.md` | The same rules for Claude Code; keep it at `docs/BRAND_GUIDE.md` in the theme repo |
| `css/tokens.css` | Every colour, type, spacing, shape and motion value |
| `css/components.css` | Every component and section style, built only from tokens |
| `js/main.js` | All behaviour, wired by `data-` attributes |
| `images/` | Logo (pink, white, charcoal versions) and current favicon |

Each section carries an HTML comment naming the theme section it becomes and the settings it needs.

## Things to know

- Images are labelled placeholders at their final ratio; replace with real photography.
- Text in `[square brackets]` and yellow "placeholder" flags marks content PMD must supply (ratings, clinical data, press quotes, bundle prices, disclaimers).
- The footer's Reduce motion switch is remembered across pages (localStorage) and works alongside the OS setting.
