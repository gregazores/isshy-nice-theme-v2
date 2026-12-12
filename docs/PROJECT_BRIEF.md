# PMD Beauty Shopify theme rebuild: project brief and technical spec

Dec 10, 2026 · @Greg Azores

> **Note (added 11 Dec 2026):** converted from the original .docx in `brief/`. Where this brief conflicts with `docs/BRAND_GUIDE.md`, the brand guide wins. Later decisions are listed in `CLAUDE.md` under "Decisions": the slower mockup motion values replace the 150 to 400 ms limits below, and there is no old-theme inventory (Phase 0 and the kickoff prompt's `old-theme/` tasks are skipped).

## Project overview and targets

PMD Beauty will rebuild its Shopify theme on a clean Dawn base, moving mobile Lighthouse performance from 22 to 90+ and reaching a WAVE AIM score of 9 or 10 out of 10, while keeping the current brand and adding a modern layout with animation and page transitions.

**Store:** PMD Beauty, a beauty-tech brand selling dermatologist-developed devices (microdermabrasion, sonic cleansing, LED therapy, lip and body tools) plus skincare and accessories. A UK storefront exists with UK pricing and shipping. Devices carry a 20-year warranty, which is a trust point to surface in the design.

**Why rebuild rather than patch:** the theme has passed through several developers. Sections, CSS, scripts and JSON-LD are scattered, and snippets from uninstalled third-party apps remain. Starting from Dawn removes that debt. Decided 10 Dec 2026: the build is app-free, with no third-party apps or scripts until the core theme meets its targets; apps are reconsidered one at a time after launch.

**Team:** one developer working with Claude, Shopify CLI, GitHub and Visual Studio Code, on a Partners development store. No deadline.

| Target | Today (home page, 10 Dec 2026) | Goal |
| --- | --- | --- |
| Lighthouse performance, mobile | 22 | 90+ |
| Lighthouse performance, desktop | 59 | 90+ |
| Lighthouse accessibility | 84 | 100 |
| Lighthouse SEO | 75 | 95+ |
| Lighthouse best practices | 69 mobile, 73 desktop | 95+ |
| WAVE AIM score | Not yet read | 9 or 10 out of 10 |
| Scope | All templates | Home, collection, product, cart, search, blog, article, pages, 404, customer accounts |

The Lighthouse tests ran on a slow connection, so absolute numbers are pessimistic. Re-test on the same settings after each phase so comparisons stay fair.

## Current state: Lighthouse findings

The home page is slow mainly because of scripts, not the server: the root document responds in 60 ms, but mobile total blocking time is 4,230 ms and the page makes 619 requests (8.97 MB), 293 of them third-party. Source: Lighthouse 13.5.0 runs on pmdbeauty.com, 10 Dec 2026, simulated throttling, from the two JSON files supplied.

**Test caveat:** a Chrome extension (ID eiaeiblijfjekdanodkjadfinkhbfgcd) was active during both runs. It loaded a 1.1 MB stylesheet and a 1.1 MB script and added roughly 380 to 400 ms of main-thread work, so it inflates request counts, weight and blocking time. Re-run baselines in an incognito window with extensions off, ideally on a faster connection, before treating these as final.

| Metric | Mobile | Desktop |
| --- | --- | --- |
| Performance score | 22 | 59 |
| First Contentful Paint | 1.6 s | 0.7 s |
| Largest Contentful Paint | 8.7 s | 2.7 s |
| Total Blocking Time | 4,230 ms | 350 ms |
| Cumulative Layout Shift | 0.27 | 0.095 |
| Speed Index | 9.7 s | 3.3 s |
| Page weight | 8,763 KiB | 8,069 KiB |
| Unused JavaScript | 1,915 KiB | 2,044 KiB |
| Accessibility / Best practices / SEO | 84 / 69 / 75 | 84 / 73 / 75 |

**What the data points to**

- **Third-party scripts dominate.** Google Tag Manager loads three separate tags (G-25RYDZX8B7, AW-1017052144, GT-NS8CVNVL). Rebuy, ConvertCart, Facebook, TikTok, Pinterest, Microsoft Clarity, AppLovin, Skimbit, Square marketplace and (on desktop) Redo also load. Rebuy alone is about 735 KB, and ConvertCart about 800 KB including a 588 KB recommendations call. The Apps-to-keep decision drives most of the speed gain.
- **Hero image delays LCP.** The LCP element is the first slideshow banner. On mobile its request starts 684 ms after the document arrives, and it then waits 355 ms to render. The `<img>` has alt="" on a promotional banner and is the same slide that fails the image-alt audit.
- **Images are oversized.** Lighthouse estimates 874 KiB (mobile) and 400 KiB (desktop) of savings, with 116 image requests on mobile. Several ConvertCart images lack responsive sizing.
- **Caching and fonts.** About 1.1 MB of savings from cache lifetimes, 270 to 280 ms from font-display, plus forced reflow and layout-shift culprits flagged on mobile.
- **Legacy code.** 77 KiB of legacy JavaScript, and a console error on desktop, disclosure.close is not a function, from header menu code in the page itself.
- **Layout shift on mobile (0.27)** is well above the 0.1 target and needs sized media and reserved space for injected app widgets.

**Accessibility, SEO and best-practice failures to fix**

| Issue | Where | Fix in rebuild |
| --- | --- | --- |
| Buttons without names | ConvertCart carousel arrows (cc-arrow-left, cc-arrow-right) | Remove or replace the app; require labelled controls |
| Iframe without title | LiveIntent sync frame (li_sync_frame) | Remove the tracker or load it only after consent |
| Missing image alt | Promotional slideshow banner | Alt-text field on every image block, with empty alt only for decorative images |
| Touch targets too small | Slideshow dot controls (20 mobile, 11 desktop) | Minimum 24 by 24 CSS px per WCAG 2.2 criterion 2.5.8 |
| Label does not match visible text | Newsletter button (aria-label differs from visible text) | Make the accessible name contain the visible text |
| Missing meta description | Home page | Metafield-driven meta descriptions with a sensible fallback |
| Non-descriptive link | "Learn More" to /pages/mybrilliantconfidence | Descriptive link text or aria-label that includes the visible words |
| 58 third-party cookies | Marketing trackers | Consent-gated loading |
| Network errors in console | Pinterest and AppLovin hosts not resolving | Remove dead pixels |

**GTmetrix (received) and WAVE (pending):** GTmetrix, 10 Dec 2026, Seattle, Chrome 154 with Lighthouse 12.6.1, grades the home page D: performance 60%, structure 82%, LCP 1.1 s, TBT 1.2 s, CLS 0.04. The page is 6.99 MB across 496 requests (2.64 MB JavaScript, 2.00 MB images), fully loaded in 14.7 s, with 3.0 s of JavaScript execution, 20 long main-thread tasks and 4,472 DOM elements. Its top issues match Lighthouse: payload size, script execution, long tasks, DOM size and cache policy (1.07 MB potential savings). The waterfall adds more third-party sources than Lighthouse showed: Globo filter and search, Attentive, Redo, Pixamp, LeadPipe, Quinn, Colibrius, Moshi, Datadog, ipify and Shopify extension bundles. One request, `worker.modern.js`, never completed (over 13.5 s). The report screenshot also shows a 25% off sign-up popup over the hero, which should be checked for accessibility (focus, dismissal, label) in the rebuild. The WAVE report is still needed because WAVE blocks automated readers.

## Current state: theme code audit

The theme is a Dawn 7.0.0 fork (pmd-shopify-theme-2024-master, exported 10 Dec 2026) with 829 files, and its biggest problems are template sprawl and scripts pasted into layout/theme.liquid. This is a first-pass scan of the export; Phase 0 confirms each item.

| Area | Finding |
| --- | --- |
| Size | 165 assets (3.2 MB), 108 sections, 106 snippets, 412 JSON templates, 7 layouts, one theme block, 2 locale files |
| Template sprawl | 143 collection, 138 page and 126 product template files. About 160 are market variants (context.australia, context.ca, context.eu, plus au, canada, europe, us), so each page type is duplicated per market |
| theme.liquid | 1,041 lines with 58 `<script>` tags, 35 of them inline, and 4 different Google Tag Manager containers (GTM-KJPHTPQ, GTM-NLPCH4F, GTM-PDRP342, GTM-WK3LJSZ) |
| Duplicated tags | Skimlinks, ALBSS, ShopMy, Awin (dwin1), Pixie and Reddit pixel snippets each appear more than once, and the GTM snippet four times |
| Third-party code in the layout | ManyChat, Mobile Commerce widget, Fathom, Skimlinks, Black Crow, Everflow, Google Calendar scheduling button, LeadPipe, Pixamp, AddShoppers, Reddit pixel, ShopMy, Awin, ConvertCart, Triple Whale, WKND, plus Yotpo, Rebuy, Klaviyo, Attentive and Redo references in other files |
| jQuery | jQuery 3.5.1 is loaded (88 KB), alongside Vimeo and Globo scripts that depend on it |
| App-built files | Tapita (324 KB script plus 12 snippets and 2 sections), Tolstoy (5 files), Shogun (4 sections plus a separate landing layout), Replo chunks, Globo filter (29 files, about 500 KB across CSS and JS) |
| Dead or backup code | Unreferenced: 24 sections (including main-collection-product-grid-globo-backup, banner-large-disney, header-temporary), 9 snippets (card-productxxx and Tapita variants) and 9 assets (globalbak.js, globalbak2.js, product-form-bak.js, three Globo files, cart-notification.js) |
| JSON-LD | Six separate ld+json blocks inside header.liquid (three), main-product.liquid and main-article.liquid (two); none use Shopify's structured_data filter, so schema is hand-written and scattered |
| Accessibility | 139 `<img>` tags in sections and snippets have no alt attribute; a skip link and lang attribute exist; no positive tabindex found |
| Images and loading | 46 files use image_tag and 62 use lazy loading, so image handling is partly modern but inconsistent |
| Stale artefacts | A page template named accesibility (misspelled), duplicate birthday-club and birthday-club2, and global.js/globalbak*.js copies of about 120 KB each |

**Decisions this raises for the plan**

1. **Markets:** Decided: the rebuild serves one market only, the store's default market, but is written to be market-ready. The Australia, Canada and EU template variants (about 167 files) are not carried over, and no market-specific content or logic is built. Additional markets are added later using Shopify Markets, with one shared template per page type and translations or metafields for differences. This leaves roughly 20 to 40 templates for the default market once duplicate product, collection and page templates are merged.
2. **Product, collection and page templates:** 126 product templates and 138 page templates suggest per-product and per-page layouts built over time. Phase 0 groups them by section content so identical ones merge.
3. **Tracking:** one GTM container (or Shopify Customer Events) replaces four; each marketing pixel gets an owner and a keep or drop decision.
4. **Page builders:** Decided: Shogun, Replo, Tolstoy and Tapita are removed. Their pages, sections, snippets, assets and landing layouts are not carried over, and any page that depends on them is rebuilt later with native Dawn sections. Phase 0 lists which live pages use them so none is lost unnoticed.
5. **Filtering:** Decided: Globo filter is removed and the rebuild uses Shopify's native Search and Discovery filters, which Dawn supports without extra weight. This can be revisited later if merchandising needs exceed what native filters offer. Filter groups and sort options are configured by you in the Search and Discovery app.

**Market-ready rules (single market now, more later)**

The theme serves the default market only, but nothing in it assumes one country, currency or language, so a new market is switched on in Shopify admin without code changes.

- **Money:** always output prices with the money filters and cart.currency; never type a currency symbol or code in Liquid, JavaScript, schema or copy.
- **Links and URLs:** use routes.* objects and request.locale.root_url instead of hard-coded paths, so subfolder and domain markets work.
- **Language and strings:** every visible string comes from locales/; `<html lang>` uses request.locale.iso_code; no text is baked into images where it can be live text.
- **Country and language selector:** built as a snippet using Dawn's localization form, shown only when more than one country or language is available (localization.available_countries.size > 1), so it appears automatically when a market is added and is hidden today. It follows the accessibility rules, with labelled controls and keyboard use.
- **Market-specific values:** thresholds such as free shipping, promotional messages and legal links are theme settings or market metafields, never constants in code; the default market's values are the fallback.
- **SEO:** canonical_url on every template; Shopify supplies hreflang and alternate tags for enabled markets, which are checked when a second market launches; structured data reads currency and URL from Shopify objects.
- **Templates:** one template per page type, with no context.* copies; market differences go through settings, metafields or translations.
- **Testing:** a Phase 7 check switches the dev store to a second test market (different currency and language) to confirm nothing is hard-coded, then switches it off again.

**Automatic redirection and market domains**

The live store uses separate domains for the EU, Canada, Australia and other markets. Visitor redirection between them is handled by Shopify itself, not by theme code, so the theme contains no redirect scripts.

- **Native tool:** Shopify's free Geolocation app suggests or redirects visitors to the right market or language by country or browser language, and is configured in the Shopify admin. As a Shopify first-party feature it is allowed in an app-free build, and it is switched on only when more than one market is live.
- **Today:** with one market there is nothing to redirect, so Geolocation stays off. Before launch, confirm how the old market domains (EU, CA, AU and any others) will behave: either they are removed from the store and redirected with 301s to the default market, or they stay connected and keep their own templates until Markets are rebuilt. Do not leave live domains pointing at removed templates.
- **Later, when markets return:** attach each domain to its market in Settings, Markets, Domains; use Geolocation for the country and language prompt; keep the theme's country and language selector for manual switching; test that search engine crawlers and users with a chosen market are not forced to redirect.
- **Accessibility:** any redirect banner or popup must be keyboard operable, have a clear label, be dismissible, never trap focus and never move the visitor automatically without warning.
- **SEO:** each market domain keeps its own canonical, Shopify supplies the hreflang tags between market domains, and 301 redirects from old URLs are mapped before any domain change. Verify in Search Console after each market change.

## Competitor analysis

The strongest competitors win on four things PMD can borrow as patterns: a guided product finder or quiz, device bundles with a visible saving, evidence-based trust blocks (clinical numbers, certifications, press), and mega menus organised by concern. All eight sites were read as extracted page text on 9 to 10 Dec 2026 (Foreo, CurrentBody, NuFACE, ZIIP, Silk'n, Therabody, borboleta), and Medicube UK.

**Limit of this pass:** text extraction cannot show animation, scroll effects, spacing, or real colours. The paid session should review each site visually in a browser and record motion patterns (hero, scroll reveals, page transitions) as short notes with screenshots.

| Site | Patterns worth adapting | Watch out for |
| --- | --- | --- |
| Foreo | Mega menu by routine and concern with per-product one-liners; "250+ awards" logo grid; celebrity and influencer proof; bundles listing contents with a saving figure; quiz and live chat; 12 languages | Dense navigation; many badge types |
| CurrentBody | Menu cards with thumbnail, rating and price; trust badge row (safety, independent testing, dermatologist approved); post-add "Bundle and Save" modal; free-delivery progress nudge in the basket; journal articles on the home page | No clear hero in the text; heavy modal use |
| NuFACE | Stacked offers bar (multi-device saving, shipping threshold, FSA/HSA); quiz tile inside the menu; product labels such as "best seller" or "3-min fix"; add-to-cart button that flips to "ADDED"; "Real skin, real results" with before/after cards; "Skip to content" link | Several promotions compete for attention |
| ZIIP Beauty | Looping video heroes; clinical stat blocks (percent change, participants, duration); routine sets as bundles; numbered pillar storytelling; press strip with pull quotes | Autoplay video needs a pause control and reduced-motion handling; country gate modal adds friction |
| Silk'n | Three-line shipping, returns and delivery bar; concern-first category tiles; video hero | Product cards without price or add to cart; no reviews on home |
| Therabody | Three-level goal-based mega menu; product finder in the menu, empty cart and a dedicated module; hover image swap on cards; edition tags ("3rd Gen"); research cards with third-party logos; app promo tile | No star ratings; claims carry footnotes that need careful handling |
| Medicube UK | Threshold offer in the top bar; five-tile trust grid; short product video clips | Duplicate hero and duplicate category lists; third-party reseller, so branding is weak |
| borboleta | Before/after swipe slider; verified-buyer testimonial cards; "just added to cart" confirmation; simple two-path category split; brand story with personality | Exit popup; limited bundle logic |

**Features to prioritise for PMD**

1. A device finder quiz (skin concern, routine, budget) with a results page and add-to-cart. Three of eight (Foreo, NuFACE, Therabody) feature one prominently.
2. Concern-first mega menu with product thumbnails and ratings, plus a drill-down mobile drawer with a back button.
3. Bundle cards that list contents and show the saving, plus a free-shipping progress bar in the cart drawer.
4. A trust block built from PMD's own substantiated facts: 20-year warranty, dermatologist development with Dr. Mark B. Taylor, clinical testing, and awards. Claims such as "FDA cleared" or percentage results must come from PMD's own documentation, not copied from competitors.
5. Before/after and review cards with verified-buyer labels, using accessible carousels (visible controls, no autoplay without a pause button).
6. Motion kept purposeful: scroll reveals, hover image swaps, smooth page transitions via the View Transitions API with a fallback, all disabled under prefers-reduced-motion.

Copy patterns, not assets: do not reuse competitor text, imagery, layouts pixel for pixel, or claims.

## Technical standards

Every change must pass four gates before merge: Shopify Theme Check clean, Lighthouse CI at or above target, an automated accessibility scan with no new violations, and a manual keyboard and screen-reader check on the touched templates. These standards are the working rules for the whole project.

**Architecture (Dawn conventions)**

- Start from the current Dawn release on a new branch; record the version in README.md and pin it. Verify the latest release at kickoff.
- Keep Dawn's folder roles: layout/ (one theme.liquid, one password.liquid), templates/*.json (JSON templates only), sections/ (self-contained, with a {% schema %} including presets and settings), snippets/ (small, reusable, documented with a {% doc %} header), blocks/ (theme blocks) where Dawn or Shopify's current theme-block model supports it, config/settings_schema.json, and locales/.
- One section, one job. Each section owns its CSS and JS: load a section's stylesheet and script only on templates that render it, using asset_url with stylesheet_tag and defer scripts, or Liquid's {% stylesheet %} and {% javascript %} for small section-local code.
- Interactive components are native custom elements (Dawn's pattern, for example `<product-form>`, `<cart-drawer>`) with no jQuery and no framework. Share behaviour through a small global.js and per-feature modules.
- Design tokens live in one place: CSS custom properties for colour, type scale, spacing, radius, motion durations, generated from theme settings in snippets/css-variables.liquid. Components read tokens and never hard-code brand values.
- Every user-facing string comes from locales/*.json. Every schema label and setting is translatable.
- No app code in the theme except through Shopify's app blocks and embeds, so uninstalling an app leaves no residue.

**Performance**

| Area | Rule |
| --- | --- |
| Core Web Vitals | LCP 2.5 s or better, INP 200 ms or better, CLS 0.1 or better at the 75th percentile |
| Lab score | Lighthouse performance 90 or higher on mobile and desktop, tested for the home, collection, product and cart templates |
| LCP image | First hero image uses fetchpriority="high", loading="eager", correct sizes, and an alt field; every other image is loading="lazy" with explicit width and height |
| Images | Shopify's image_url and image_tag with responsive widths, WebP or AVIF by CDN, no image larger than its display size at 2x |
| JavaScript | No render-blocking scripts; defer by default; load nothing on the critical path that is not needed for first paint; budget proposed at under 150 KB compressed first-party JS per template |
| CSS | Critical rules inline or in the layout stylesheet; template and section CSS loaded on demand; no unused framework CSS |
| Fonts | Self-hosted WOFF2 subsets, font-display: swap or optional, preload only the one or two faces used above the fold, a size-adjusted fallback to avoid shift |
| Third parties | Tracking and marketing pixels move out of theme.liquid into Shopify Customer Events (web pixels), gated by the Customer Privacy API; remaining app scripts load after interaction or idle; each app gets a written cost and benefit review |
| Layout stability | Reserve space for every injected widget (reviews, upsells, chat) with min-height or aspect-ratio containers |
| Caching | Use Shopify's CDN and versioned asset URLs; avoid duplicate downloads of the same library |

**Accessibility (WCAG 2.2 Level AA)**

- Landmarks and headings: one `<h1>` per page, ordered headings, header, nav, main, footer, and a visible "Skip to content" link.
- Keyboard and focus: every control reachable and operable by keyboard, a visible focus ring with 3:1 contrast, focus not hidden behind sticky headers or drawers (2.4.11), focus trapped and returned correctly in drawers and modals.
- Pointer targets at least 24 by 24 CSS px (2.5.8); no interaction that needs dragging without an alternative (2.5.7). This fixes the slideshow dots Lighthouse flagged.
- Contrast: text 4.5:1, large text and UI components 3:1, including text over hero images and sale badges.
- Names and labels: every button, link, form field and icon has an accessible name that contains its visible text (2.5.3); descriptive link text instead of "Learn More" alone.
- Images: an alt-text field on every image setting; decorative images use empty alt only when truly decorative.
- Motion: respect prefers-reduced-motion; any auto-moving content over 5 seconds has a visible pause control (2.2.2); no flashing; carousels have visible previous, next and pause buttons and do not autoplay by default.
- Forms and accounts: visible labels, programmatic error text linked with aria-describedby, no re-asking for data already entered (3.3.7), authentication that allows password managers and paste (3.3.8), consistent help location (3.2.6).
- Dynamic updates (cart count, filter results, add-to-cart status) announced with aria-live regions.
- Test with: Lighthouse and axe-core in CI, WAVE on each template, keyboard-only passes, and VoiceOver plus NVDA on home, collection, product, cart and checkout entry.
- Publish an accessibility statement page. Legal exposure varies by market (US ADA, UK Equality Act 2010, EU accessibility rules for sales into the EU), so confirm requirements with counsel; this brief treats WCAG 2.2 AA as the engineering target.

**SEO and structured data**

- One `<title>` and meta description per page, driven by page_title and page_description with sensible fallbacks; canonical URL on every template; robots handled for filtered and paginated URLs; hreflang is never hand-written: Shopify generates alternate-language and market tags for enabled markets, and the theme only needs correct `canonical_url` output and market-ready code (see the audit section). Verify the generated tags when a second market is added.
- Single source for JSON-LD: Organization and WebSite (with SearchAction) in the layout, Product with Offer and AggregateRating on product pages, BreadcrumbList on collection and product pages, Article on blog posts. Use Shopify's structured_data filter where available, add review data only from a reviews app that outputs valid data, and ensure no duplicate or conflicting blocks from apps. Validate with the Rich Results Test and Schema.org validator.
- Semantic HTML first, one `<h1>`, descriptive image file names and alt text, internal linking from content to products, clean URLs, a generated sitemap, and lang set on the <html> element.
- Preserve existing URLs; add 301 redirects for anything that moves, tracked in a redirect map before launch.

**Motion and design system**

- Brand colours, logo and type stay as they are today; tokens capture them once during Phase 1.
- Motion limited to transform and opacity, 150 to 400 ms, one easing set, driven by CSS where possible (scroll reveals through IntersectionObserver or CSS scroll-driven animations, hover image swaps, drawer transitions).
- Page transitions use cross-document View Transitions (@view-transition { navigation: auto; }) as progressive enhancement, so browsers without support simply navigate normally. Everything is disabled under prefers-reduced-motion: reduce.
- Library choices: no animation library unless a specific effect cannot be built natively; if one is needed, load it only on the templates that use it.

**Readability, golden-ratio layout and animation scope (added 10 Dec 2026)**

The look moves to larger type, spacing and column splits built on the golden ratio (φ ≈ 1.618), with a richer motion layer of scroll reveals, page transitions and hover effects, all kept within the accessibility and performance rules above.

| Token | Rule |
| --- | --- |
| Body text | 18 px (1.125rem) minimum on all screens, line-height 1.6, line length 60 to 75 characters; captions and fine print never below 14 px |
| Type scale | Steps multiply by √φ (about 1.272) so sizes stay usable: 18, 23, 29, 37, 47, 60 px, with the largest headings fluid through clamp() so mobile never exceeds the viewport; full φ jumps are used only between display and body |
| Spacing scale | Base 0.5 rem multiplied by φ at each step: 0.5, 0.8, 1.3, 2.1, 3.4, 5.5, 8.9 rem, stored as --space-1 to --space-7 |
| Layout splits | Two-column sections use a 1.618fr to 1fr ratio (61.8 percent to 38.2 percent), alternating sides; image aspect ratios 1.618:1 for banners and 1:1.618 for tall portraits; card grids keep equal columns for scanning |
| Resize and spacing safety | Text scales to 200 percent without loss (WCAG 1.4.4) and survives user text-spacing overrides (1.4.12); no fixed-height text containers |

The golden ratio is a design guide, not a rule that overrides function. Where it conflicts with a readable line length, a tap target or a product image crop, usability wins, and Phase 1 records those exceptions.

**Animation catalogue**

| Type | Pattern | Rules |
| --- | --- | --- |
| Page transitions | Cross-document View Transitions with a soft cross-fade, shared element morph for product image from collection card to product page | @view-transition { navigation: auto; } as progressive enhancement; under 300 ms; skipped for reduced motion; no effect on back-forward cache or tracking |
| Scroll transitions | Section reveals (fade and rise by about 21 px), staggered card grids, a subtle image parallax, sticky storytelling sections for device features, count-up for clinical stats | CSS animation-timeline: view() where supported, with an IntersectionObserver fallback; transform and opacity only; content stays visible if scripts fail; no scroll hijacking |
| Hover and focus | Second product image on card hover, gentle image zoom, button fill and arrow shift, link underline draw, mega-menu fade, add-to-cart state change | Wrapped in @media (hover: hover); every hover effect has an equal :focus-visible effect; never hides information only available on hover |
| UI motion | Cart and menu drawer slides, accordion height, quiz step transitions, "added to cart" confirmation | 150 to 400 ms with one shared easing curve; announced to assistive tech through live regions |
| Ambient motion | Looping hero video or marquee of awards and press | No autoplay with sound; a visible pause button; paused when off-screen and under reduced motion; poster image for LCP |

Safeguards: all motion is controlled by tokens (--duration-*, --ease-*) and a single prefers-reduced-motion: reduce block that disables it; a user-facing site setting to turn animations off is added in the theme settings. Motion code is held to a proposed budget of under 5 KB of JavaScript, no animation library by default, and Lighthouse and INP are re-measured after Phase 5. If an effect costs more than its value (for example, a parallax that hurts mobile scroll), it is cut.

## Tooling and workflow

The build runs best as Claude Code inside Visual Studio Code (or the terminal) against a local Git repository, with the Shopify AI Toolkit installed, because the work is many file edits plus CLI runs against a development store. Confirm that your paid plan includes Claude Code before starting; a plain chat session cannot edit your local files unless your computer is linked.

**Shopify AI Toolkit** (docs). It gives the AI Shopify-specific context: developer docs, API schemas, Liquid validation and CLI-based store management. It needs Node.js 18 or later and has three parts: a shopify skill (Liquid, Admin API, Functions, Polaris, Hydrogen, CLI), a local MCP server (@shopify/dev-mcp, no authentication) and an auto-updating plugin bundle.

```
# Recommended: plugin install for Claude Code
claude plugin install shopify-ai-toolkit@claude-plugins-official

# Alternatives
npx skills add Shopify/shopify-ai-toolkit
claude mcp add --transport stdio shopify-dev-mcp -- npx -y @shopify/dev-mcp@latest
```

The toolkit page does not describe theme-specific commands in detail, so Theme Check and the Shopify CLI remain the validators for theme work. The toolkit sends usage data by default; to opt out, create ~/.config/shopify-ai-toolkit/opt-out or set DO_NOT_TRACK=1.

**Environment setup**

1. Create a development store in the Shopify Dev Dashboard (Partners) and import products, collections, pages, blogs and menus that mirror production, so templates are tested with real content shapes.
2. Install Shopify CLI and the Shopify Liquid extension for VS Code (Theme Check runs inside the editor).
3. Create the repository: shopify theme init to copy Dawn, then commit. Keep the old theme in a separate archive branch for reference only.
4. Develop with shopify theme dev --store `<dev-store>`; push unpublished themes for review with shopify theme push --unpublished; run shopify theme check before every commit.
5. Connect the GitHub repository to the Shopify theme (Online Store, Themes, Add from GitHub) for review builds, and add Lighthouse CI to the pull request workflow so scores gate merges.
6. Never edit the live theme. Production changes go live only by publishing a reviewed, tested theme version, with the previous version kept as an instant rollback.

**Working agreement with Claude**

- One phase per session. Start each session by reading this brief and the latest PROGRESS.md; end it by updating PROGRESS.md with decisions, open questions and next steps.
- Small, reviewable commits, one concern each, on feature branches; the developer approves each merge.
- Claude runs Theme Check and, where possible, Lighthouse after each change and reports results before moving on.
- Anything needing store data, app settings, theme editor content or live-site checks that Claude cannot reach goes on a short "needs you" list in PROGRESS.md.

**Collaboration mode: built together, file by file (decided 10 Dec 2026)**

The developer and Claude build the theme together, one file at a time, so the developer understands every part of the code. Claude does not generate whole sections, templates or phases unattended.

- **One file per step.** Claude proposes the next file, explains its purpose and how it fits Dawn's structure, shows the code, and explains the key lines. The developer reads it, asks questions, edits if wanted, and approves before it is saved and committed.
- **Order matters.** Files are built from the foundation up: tokens and base CSS, layout, then snippets, then sections, then templates, so each file builds on something already understood.
- **Explain choices.** For each file Claude states what alternatives it considered (for example, native CSS versus a script), why it chose this one, and what it costs in performance and accessibility.
- **Developer drives.** The developer decides what comes next, can ask for a simpler version, and can write a file first for Claude to review.
- **No silent changes.** Claude does not edit files the developer has not seen, does not bulk-generate or bulk-refactor, and lists any file it touches. Search-and-replace across many files is proposed first with a preview.
- **Checks after each file.** Theme Check, and Lighthouse or axe where relevant, run per file or small group of files, and results are discussed before moving on.
- **Running notes.** PROGRESS.md records what each file does and any decision made, so the developer builds a readable record of the theme as it grows, plus a short glossary of the conventions used.

This makes the build slower than letting Claude run unattended, but it is the agreed approach because full developer knowledge of the theme is the goal.

## Phased plan and acceptance criteria

The work runs in eight phases, each ending at a gate that must pass before the next begins. Phases 0 to 2 are foundations, 3 to 5 deliver pages, and 6 to 7 harden and launch. Scores below are measured on the development store with the same Lighthouse settings and a fast connection, with extensions off.

| Phase | Scope | Acceptance gate |
| --- | --- | --- |
| 0. Discovery and baseline | Download the live theme as a read-only archive; inventory sections, snippets, scripts, schema and apps in use; list dead app code; capture clean baselines (Lighthouse in incognito, WAVE and GTmetrix exports, Search Console Core Web Vitals, GA4 bounce rate and top pages); record brand tokens (colours, fonts, logo, spacing) and current URL list | Inventory and app decision table complete; baselines saved in the repo; brand tokens documented; you have signed off the keep, drop and replace list for apps |
| 1. Foundation | Dawn base on a new repo; design tokens; layout, header, footer, cart drawer skeleton; locales; Theme Check and Lighthouse CI wired up; consent and Customer Events setup | shopify theme check clean; empty-shell pages score 95+ mobile; CI blocks merges below target |
| 2. Core commerce templates | Product, collection with filtering and sorting, cart, search, predictive search | Add-to-cart, variants, filters and cart work on keyboard and touch; axe has zero violations; product schema validates |
| 3. Home and marketing sections | Modern hero, concern tiles, bundle cards, device finder quiz, trust block, review and before/after sections, announcement bar | Every section has schema presets, translations and alt-text settings; no layout shift above 0.1; works with reduced motion |
| 4. Content and account pages | Blog, article, pages, 404, password, customer account templates, gift-card and policy pages | All templates render with real content; headings and landmarks pass WAVE |
| 5. Motion and page transitions | Scroll reveals, hover states, drawer motion, cross-document View Transitions with fallback | Animation uses transform and opacity only; reduced-motion respected; no new TBT or INP regression |
| 6. Apps, tracking and SEO | Finalise JSON-LD, meta, canonicals and redirects; prepare Shopify Customer Events as the home for any future tracking. No third-party apps are installed in this build | Zero third-party scripts in the theme; no duplicate schema; Rich Results Test passes; redirect map complete |
| 7. QA and launch | Cross-browser and device testing, screen-reader pass, final Lighthouse and WAVE, content freeze, publish, monitor | Mobile and desktop Lighthouse performance 90+; accessibility 100 in Lighthouse and WAVE AIM 9 or 10; zero WAVE errors on key templates; Core Web Vitals green after 28 days of field data; rollback theme kept |

Phase 0 matters most for realistic targets: the app-free build should reach 90+ on its own, and later app decisions determine how much of that score survives. The current Rebuy, ConvertCart, Facebook, TikTok, Pinterest, Clarity, AppLovin, Skimbit, Square and Redo scripts together account for most of today's blocking time, so each app needs a keep, replace or drop decision with an estimated performance cost.

**App-free build: how app features are handled.** Features the old store got from apps are rebuilt natively in the theme or left on a post-launch backlog. Shopify's own first-party features (Search and Discovery filters, Customer Events, Shopify Forms, theme settings and metafields) count as native.

| Feature | Approach in this build |
| --- | --- |
| Product filtering and search | Shopify Search and Discovery filters; Dawn predictive search |
| Reviews and before/after | Testimonial and before/after sections fed by metafields and metaobjects you maintain; review-app ratings and review schema return later if wanted |
| Bundles and upsells | Bundle cards built from products and collections, plus a free-shipping progress bar in the cart drawer using native cart data |
| Device finder quiz | Built in Liquid and a small script, with results mapped to products by metafields |
| Email and SMS capture | Native newsletter form (Shopify Forms or the Dawn form) until a marketing platform is reconnected |
| Analytics and ad pixels | None in the theme; reconnected through Shopify Customer Events after launch, with consent |
| Subscriptions, loyalty, chat, affiliate and popups | Out of scope; recorded on the backlog with the native alternative, if any |

**Deliverables the repo should contain at the end**

- The theme, with a README (structure, conventions, how to add a section, how to run tests).
- docs/ with the app decision table, token reference, accessibility statement draft, QA checklist and redirect map.
- A PROGRESS.md log and before-and-after score tables.

## Risks, safeguards and open questions

The biggest risk is reinstalling apps in Phase 6 and losing the speed gained earlier, so every app is budgeted before it returns.

| Risk | Safeguard |
| --- | --- |
| Apps reinstalled later erase the performance gain | Written cost per app; load via app blocks or on interaction; re-run Lighthouse after each install |
| Rebuild breaks revenue features or tracking | Feature and event checklist from Phase 0; test purchase and pixel events on the dev store before launch |
| SEO loss from changed URLs, headings or schema | Keep URLs; 301 map; before-and-after crawl; Search Console monitoring for 4 weeks |
| Content and settings do not carry over to the new theme | Inventory of theme-editor content per template; you re-enter or migrate it, Claude provides a checklist |
| Misleading Lighthouse numbers from slow internet or browser extensions | Retest in incognito on a fast connection; compare relative change, and use field data from Search Console |
| Accessibility regressions from animation and carousels | Reduced-motion rules, visible controls, CI scans on every pull request |
| Competitor claims copied into PMD copy | Use only PMD's own substantiated claims; legal review of regulated wording (clinical, FDA, results) |
| Claude session limits interrupt work | One phase per session, PROGRESS.md handoff, small commits |

**Inputs still needed from you**

- ☐ WAVE report summary: errors, contrast errors, alerts and the AIM score per key page. WAVE and GTmetrix could not be read automatically, so export or paste the totals and the detailed list.
- ☐ GTmetrix report (received 10 Dec 2026).
- ☐ Clean Lighthouse reruns (incognito, no extensions) for home, a collection, a product and the cart.
- ☐ Live theme download (received) and a list of installed apps for the post-launch backlog; no app decisions are needed to start.
- ☐ Brand assets: logo files, colours, fonts and any style guide.
- ☐ Search Console Core Web Vitals and GA4 bounce rate, top landing pages and device split.
- ☐ Confirm which country and currency the default market is (for example US dollars or UK pounds), so prices, shipping copy and the free-shipping threshold are correct. Other markets are deferred.
- ☐ Quiz scope: the questions, the concerns and the product mapping, if a device finder is wanted.
- ☐ Legal wording for clinical and warranty claims shown in trust sections.
- ☐ Confirm how the EU, CA and AU domains are set up: domains of one store under Markets, or separate Shopify stores, and what should happen to those domains while only the default market is live.

## Kickoff prompt for the paid-plan session

Export this doc as Markdown, save it in the repository as docs/PROJECT_BRIEF.md, then paste the prompt below at the start of the first session.

```
You are helping me rebuild the Shopify theme for PMD Beauty (pmdbeauty.com), a beauty-tech brand.
Read docs/PROJECT_BRIEF.md in full first. It is the source of truth for goals, standards,
tooling and phases. If anything in it is unclear or contradicts what you find, ask me.

Context
- Base: current Dawn release, new repository. The old theme is reference only; do not copy app code.
- One market only (the default), but market-ready: never hard-code currency, locale, URLs or market-specific values, follow the market-ready rules in the brief, and do not build market-specific templates or hand-written hreflang. Additional markets are configured later in Shopify.
- Keep the PMD brand (colours, fonts, logo). Capture them as design tokens in Phase 0 and 1.
- Targets: Lighthouse performance 90+ on mobile and desktop, accessibility 100, WAVE AIM 9 or 10,
  WCAG 2.2 AA, clean Theme Check, valid JSON-LD with a single source.
- Tools: Shopify CLI, Shopify AI Toolkit, VS Code, GitHub, a Shopify development store.
- I do the Shopify admin, app decisions, content and store data. You write and review code.

Collaboration mode (most important)
We build this theme together, step by step, one file at a time. Never generate multiple files, whole
sections or a whole phase on your own. For each file: say what it is for and where it fits in Dawn's
structure, show the code, explain the key lines and the alternatives you considered, then wait for
my questions and approval before saving or committing. I may write some files myself for you to
review. Build from the foundation up (tokens, base CSS, layout, snippets, sections, templates). I
want to understand every file in the theme.

Rules
1. Work one phase at a time, starting with Phase 0 (discovery and baseline). Do not start the next
   phase until I approve the gate.
2. Never touch the live theme or production store. Work on branches and the development store.
3. Make small commits with clear messages. Run shopify theme check before each commit.
4. Prefer native HTML, CSS and JavaScript (custom elements, no jQuery, no animation library unless
   justified). Each section owns its CSS and JS and loads only where used.
5. Every setting is translatable; every image has an alt-text setting; every animation respects
   prefers-reduced-motion.
6. Build without third-party apps or scripts. Do not add any; log each need as a backlog item with a native Shopify alternative where one exists.
7. Report measured results (Lighthouse, Theme Check, axe) after each change, not estimates.
8. At the end of every session update PROGRESS.md with: done, decisions, open questions, a
   "needs you" list, and next steps.

First tasks (Phase 0)
1. Check the AI Toolkit and Shopify CLI are installed and working; tell me what is missing.
2. Inspect the downloaded live theme in ./old-theme: list sections, snippets, assets, templates,
   JSON-LD blocks and every third-party script or app reference. Output a table: item, file, app or
   vendor, used or dead, recommendation.
3. Use the two Lighthouse JSON files in docs/baseline/ plus any WAVE and GTmetrix exports I add to
   build a baseline table, and note the browser extension that skewed the first runs.
4. Extract brand tokens from the old theme and any assets I provide.
5. Record every app found as a post-launch backlog (not part of this build), with the native alternative for each.
6. Draft the repository structure and README for Phase 1.

Start by confirming you have read the brief, summarise the goals in five lines, and list any
questions before you touch any files.
```

Place these files in the repository before the first session: the live theme download in old-theme/, both Lighthouse JSON reports in docs/baseline/, and your WAVE and GTmetrix exports.
