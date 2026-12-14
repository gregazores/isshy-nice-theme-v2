# PMD Beauty theme: progress log

Read at the start of every session; update at the end. Sources and rules are in `CLAUDE.md`.

## Current status

- **Phase:** 1, Foundation (Phase 0 replaced by the baselines in `docs/baseline/`; see Decisions).
- **Last session:** 2026-12-14
- **Next step:** preview the dev theme (`shopify theme dev`): Tab through the home page to see the focus ring; check headings, gutters and Lato. Then Phase 1 components, starting with buttons (magenta sweep, 48px height) and cards (brand shadow, media radius), and the ~29 small font sizes and faded-text rules left in 15 component stylesheets.

## Done

| Date | What | Files |
| --- | --- | --- |
| 2026-12-11 | Project instructions written | `CLAUDE.md` |
| 2026-12-11 | Brand guide copied from the mockups (final say on visuals) | `docs/BRAND_GUIDE.md` |
| 2026-12-11 | Project brief converted from the .docx | `docs/PROJECT_BRIEF.md` |
| 2026-12-11 | Lighthouse baselines of the live site saved | `docs/baseline/pmd_lighthouse_mobile.json`, `docs/baseline/pmd_lighthouse_desktop.json` |
| 2026-12-12 | Git ignore rules: screenshots, zip, `site performance/` and the old brand guide stay local | `.gitignore` |
| 2026-12-12 | Git repo created on `main`; first commit `202ca48` (Dawn 16.2.0 base, docs, mockups; 413 files) | — |
| 2026-12-12 | Progress log started | `PROGRESS.md` |
| 2026-12-12 | Pushed `main` to GitHub (remote `origin`) | — |
| 2026-12-12 | Theme Check config: Shopify's recommended checks, MatchingTranslations off | `.theme-check.yml` |
| 2026-12-14 | Design tokens | `assets/pmd-tokens.css` |
| 2026-12-14 | Tokens converted to Dawn's 10px rem base; RGB channel tokens added for Dawn's `rgb(var(--x))` colours (same pixel values and colours) | `assets/pmd-tokens.css` |
| 2026-12-14 | Shared head snippet: tokens link, font pickers, four fixed colour schemes, Dawn variable map, body-font preload | `snippets/pmd-head-styles.liquid` |
| 2026-12-14 | Layouts and gift card wired to the snippet; cart is always the drawer; hover-effect class removed | `layout/theme.liquid`, `layout/password.liquid`, `templates/gift_card.liquid` |
| 2026-12-14 | Settings lock-down applied: trimmed global settings (Colors = info only; Typography = 2 font pickers, Lato / Playfair Display); theme renamed IsshyNice 1.0.0; settings data cleaned | `config/settings_schema.json`, `config/settings_data.json`, `locales/en.default.schema.json` |
| 2026-12-14 | 35 section colour scheme settings turned into 4-option dropdowns (same IDs and values); homepage banner `scheme-3` remapped to `scheme-1` | 31 `sections/*.liquid`, `templates/index.json` |
| 2026-12-14 | Base CSS layer over Dawn: motion timings mapped to tokens, secondary-text colour per scheme, full-strength links, brand type scale (H1 = H2 size; Dawn's large headings = Playfair display), 14px text floor, 21/34px gutters, brand focus ring (white on Dark). New token `--tracking-display` | `assets/pmd-base.css`, `assets/pmd-tokens.css`, `layout/theme.liquid`, `layout/password.liquid` |
| 2026-12-14 | 156 references to removed global settings replaced by fixed `pmd_*` values (one commented block per file); sale and sold-out badge colours from the mockup | 28 section and snippet files, `snippets/pmd-head-styles.liquid` |

## Decisions

- 2026-12-11: Brand guide outranks the design brief and project brief; slower mockup motion values apply.
- 2026-12-11: No old-theme inventory; built from fresh Dawn. Phase 0 is covered by the Lighthouse baselines.
- 2026-12-11: Single market, US / USD.
- 2026-12-12: No `.shopifyignore`. Shopify CLI only uploads theme folders, so docs and briefs never reach Shopify. Revisit `config/settings_data.json` before launch.
- 2026-12-12: Developer runs Git add, commit and push in VS Code; Claude suggests the message and verifies afterwards.
- 2026-12-12: MatchingTranslations is off in `.theme-check.yml`. Dawn ships ~40 partly translated language files, which produced 35,006 errors on the untouched base and would add ~40 per new English string. TranslationKeyExists stays on. Turn the check back on for specific languages if they are ever maintained.
- 2026-12-14: Settings lock-down. The marketing team edits content in the theme editor; design lives in code (tokens). Global settings kept: logo, favicon, colour schemes, reveal on scroll, font pickers, brand information, social links, search, currency code, cart note, cart drawer collection, customer account menu. Everything else (typography scales, layout, buttons, pills, inputs, cards, containers, media, pop-ups, drawers, badges, logo width, cart type) is removed and fixed by tokens.
- 2026-12-14: Build order for the lock-down: (1) tokens, (2) rewire Dawn's variables in `layout/theme.liquid` to the tokens, (3) new `settings_schema.json` and clean `settings_data.json` together, (4) fix leftover `settings.*` references (~490 across 43 files at baseline). Removing settings first would blank Dawn's CSS variables.
- 2026-12-14 (superseded the same day, see next): Colour schemes. Native scheme picker kept; token colours applied by scheme ID, stored hex values ignored.
- 2026-12-14: Colour schemes, final. `color_scheme_group` is removed from `settings_schema.json` and replaced by an information block explaining the four schemes. The colours are fixed CSS classes in `snippets/pmd-head-styles.liquid`: scheme-1 White, scheme-2 Grey, scheme-3 Pink band, scheme-4 Dark. Every `color_scheme` setting becomes a `select` with the same ID and values (`scheme-1`…`scheme-4`), so saved templates keep working. The group must be removed in the same change as the conversion, or the theme fails validation.
- 2026-12-14: Body text gets its own variable, `--color-body-text` (#4D4D4D on light schemes), instead of Dawn's 75% opacity of the heading colour. Other places where Dawn fades text with opacity are checked against the contrast list in the base CSS step.
- 2026-12-14: rem = 10px. Dawn's `html { font-size: 62.5% }` stays and the tokens are written for it (1.8rem = 18px). Switching to a 16px base would break every rem value in Dawn's CSS.
- 2026-12-14: One shared head snippet (`pmd-head-styles`) for `theme.liquid`, `password.liquid` and `gift_card.liquid`, instead of three copies of the style block. Each layout keeps only what differs (html/body rules, gift card's four extra variables).
- 2026-12-14: Fonts in code. The body picker drives body text and H2–H4 (bold); the second picker (`type_header_font`) drives `--font-display`, the hero headline only. Weight, style and scale are fixed (400/700, normal, 1). Only the body font is preloaded; the hero will preload the display font where it renders.
- 2026-12-14: Removed global settings are replaced in Dawn's code by a commented `{%- liquid %}` block of `pmd_*` values at the top of each affected file (after `{% enddoc %}` in snippets), keeping Dawn's code otherwise unchanged until each component is rebuilt. Values: page width 1280 (= `--container`; Liquid can't read CSS variables), cards in Dawn's "card" style on White, badges top left, logo width = aspect ratio × 32 (32px high), cart = drawer, vendor hidden, Dawn borders/shadows 0. Liquid `#` comments must sit on their own line.
- 2026-12-14: Theme renamed IsshyNice 1.0.0 (`theme_info` and settings preset). Admin strings use US English to match the brand guide.
- 2026-12-14: Base styles live in `assets/pmd-base.css`, loaded right after Dawn's `base.css` and overriding it with the same selectors (no `!important`). Dawn's `base.css` stays as shipped, for readable diffs and easy comparison with future Dawn releases. Measured cost: the overridden Dawn rules are 938 bytes gzipped (base.css is 13,519 gzipped). See backlog for merging before launch.
- 2026-12-14: Secondary text uses `--color-text-secondary` per scheme (#6B6B6B on White/Grey, charcoal on Pink band, white on Dark), replacing Dawn's opacity-faded text, which isn't on the contrast list (e.g. `.subtitle` was ~4.2:1 on the pink band). Dawn's 50% focus ring (~2.9:1) is replaced by the brand ring.
- 2026-12-14: Dawn's own borders and shadows are set to 0 in the snippet; PMD component CSS adds the brand shadows in the components step. Space between sections is 0 because each section carries `--section-pad`.
- 2026-12-14: Fonts. Deliberate exception to the brand guide: the two font families are editable in global settings only, via Shopify's font library pickers (body and heading: Lato; display: Playfair Display). Sizes, weights and line heights stay locked in tokens. The pickers get PMD labels in step 3.
- 2026-12-14: Section and block settings offer choices only, never free numbers. Padding and heading size from token steps; buttons by style (primary, secondary, light), never colour; text as rich text; images with an alt-text setting; `max_blocks` and `enabled_on` limit placement.

## Needs you

- [ ] WAVE summary per key page (errors, contrast errors, alerts, AIM score).
- [ ] Clean Lighthouse reruns (incognito, no extensions): home, a collection, a product, the cart.
- [ ] Search Console Core Web Vitals; GA4 bounce rate, top landing pages, device split.
- [ ] Dev store content that mirrors production: products, collections, pages, blogs, menus.
- [ ] Preview the dev theme (`shopify theme dev`) after the settings change set: brand colours, Lato at 18px, pill buttons, cart drawer. Theme Check can't see the rendered page.
- [ ] Logo and favicon uploaded in the theme editor (files are in `brief/`, not in Git).
- [ ] Quiz scope: questions, concerns, product mapping (if a device finder is wanted).
- [ ] Legal wording for clinical and warranty claims.
- [ ] How the EU, CA and AU domains are set up, and what they do while only US is live.

## Open questions

- None yet.

## Backlog (app-free build)

Features that would need an app go here with their native alternative.

- No app needs logged yet.

### Technical backlog

- Before launch (performance phase): consider merging `assets/pmd-base.css` into `base.css` and deleting the Dawn rules it overrides (saves ~938 bytes gzipped on first visit).

## Theme check results

| Date | Scope | Result |
| --- | --- | --- |
| 2026-12-12 | Untouched Dawn 16.2.0, no config | 202 files; 35,006 errors (all MatchingTranslations, 41 locale files); 27 warnings |
| 2026-12-12 | Untouched Dawn 16.2.0, with `.theme-check.yml` (baseline) | 202 files; 0 errors; 27 warnings (19 UnusedDocParam, 2 VariableName, 2 UnusedAssign, 2 UndefinedObject, 1 OrphanedSnippet, 1 LiquidComplexity), all in Dawn's own files |
| 2026-12-14 | `assets/pmd-tokens.css` added | 0 errors; 27 warnings (baseline unchanged; none in the tokens file) |
| 2026-12-14 | `theme.liquid` wired to tokens | 0 errors; 26 warnings (Dawn's `UndefinedObject 'scheme_classes'` in theme.liquid gone) |
| 2026-12-14 | Snippet + `password.liquid` + `gift_card.liquid` | 0 errors; 25 warnings (password.liquid's `scheme_classes` warning gone); all remaining are in Dawn's own files |
| 2026-12-14 | Settings change set (47 files) | 0 errors; 25 warnings (unchanged). Also: 0 remaining references to removed settings, 0 `color_scheme` setting types, all 17 JSON files and 47 section schemas parse |
| 2026-12-14 | Base CSS layer (`pmd-base.css` + 3 small edits) | 0 errors; 25 warnings (unchanged). `pmd-base.css`: no raw hex, px, rem or ms values outside comments; every `var(--…)` it uses exists |

## Glossary

- **Commit:** a saved snapshot of the project in Git.
- **Stage:** choosing which changes go into the next commit.
- **Push:** sending commits to GitHub.
- **Remote / `origin`:** the local repo's nickname for the GitHub repo it pushes to.
- **Theme Check:** Shopify's own linter for theme code, built into Shopify CLI; settings live in `.theme-check.yml`.
