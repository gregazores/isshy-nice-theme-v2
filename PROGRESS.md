# PMD Beauty theme: progress log

Read at the start of every session; update at the end. Sources and rules are in `CLAUDE.md`.

## Current status

- **Phase:** 1, Foundation (Phase 0 replaced by the baselines in `docs/baseline/`; see Decisions).
- **Last session:** 2026-12-14
- **Next step:** step 2 of the settings plan: rewire Dawn's CSS variables in `layout/theme.liquid` (then `password.liquid`, `gift_card.liquid`) to read the tokens. Load `pmd-tokens.css` before Dawn's inline style block; redefine `--font-body` / `--font-display` from the font pickers.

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
| 2026-12-14 | Design tokens (not loaded yet; wired in step 2) | `assets/pmd-tokens.css` |

## Decisions

- 2026-12-11: Brand guide outranks the design brief and project brief; slower mockup motion values apply.
- 2026-12-11: No old-theme inventory; built from fresh Dawn. Phase 0 is covered by the Lighthouse baselines.
- 2026-12-11: Single market, US / USD.
- 2026-12-12: No `.shopifyignore`. Shopify CLI only uploads theme folders, so docs and briefs never reach Shopify. Revisit `config/settings_data.json` before launch.
- 2026-12-12: Developer runs Git add, commit and push in VS Code; Claude suggests the message and verifies afterwards.
- 2026-12-12: MatchingTranslations is off in `.theme-check.yml`. Dawn ships ~40 partly translated language files, which produced 35,006 errors on the untouched base and would add ~40 per new English string. TranslationKeyExists stays on. Turn the check back on for specific languages if they are ever maintained.
- 2026-12-14: Settings lock-down. The marketing team edits content in the theme editor; design lives in code (tokens). Global settings kept: logo, favicon, colour schemes, reveal on scroll, font pickers, brand information, social links, search, currency code, cart note, cart drawer collection, customer account menu. Everything else (typography scales, layout, buttons, pills, inputs, cards, containers, media, pop-ups, drawers, badges, logo width, cart type) is removed and fixed by tokens.
- 2026-12-14: Build order for the lock-down: (1) tokens, (2) rewire Dawn's variables in `layout/theme.liquid` to the tokens, (3) new `settings_schema.json` and clean `settings_data.json` together, (4) fix leftover `settings.*` references (~490 across 43 files at baseline). Removing settings first would blank Dawn's CSS variables.
- 2026-12-14: Colour schemes. Shopify's native scheme picker stays (31 Dawn sections need it), offering four named schemes: White, Grey, Pink band, Dark. The theme applies token colours by scheme ID and ignores the stored hex values; unknown schemes fall back to White. Contrast can't be broken from the editor.
- 2026-12-14: Fonts. Deliberate exception to the brand guide: the two font families are editable in global settings only, via Shopify's font library pickers (body and heading: Lato; display: Playfair Display). Sizes, weights and line heights stay locked in tokens. The pickers get PMD labels in step 3.
- 2026-12-14: Section and block settings offer choices only, never free numbers. Padding and heading size from token steps; buttons by style (primary, secondary, light), never colour; text as rich text; images with an alt-text setting; `max_blocks` and `enabled_on` limit placement.

## Needs you

- [ ] WAVE summary per key page (errors, contrast errors, alerts, AIM score).
- [ ] Clean Lighthouse reruns (incognito, no extensions): home, a collection, a product, the cart.
- [ ] Search Console Core Web Vitals; GA4 bounce rate, top landing pages, device split.
- [ ] Dev store content that mirrors production: products, collections, pages, blogs, menus.
- [ ] Logo and favicon uploaded in the theme editor (files are in `brief/`, not in Git).
- [ ] Quiz scope: questions, concerns, product mapping (if a device finder is wanted).
- [ ] Legal wording for clinical and warranty claims.
- [ ] How the EU, CA and AU domains are set up, and what they do while only US is live.

## Open questions

- None yet.

## Backlog (app-free build)

- Nothing logged yet. Features that would need an app go here with their native alternative.

## Theme check results

| Date | Scope | Result |
| --- | --- | --- |
| 2026-12-12 | Untouched Dawn 16.2.0, no config | 202 files; 35,006 errors (all MatchingTranslations, 41 locale files); 27 warnings |
| 2026-12-12 | Untouched Dawn 16.2.0, with `.theme-check.yml` (baseline) | 202 files; 0 errors; 27 warnings (19 UnusedDocParam, 2 VariableName, 2 UnusedAssign, 2 UndefinedObject, 1 OrphanedSnippet, 1 LiquidComplexity), all in Dawn's own files |
| 2026-12-14 | `assets/pmd-tokens.css` added | 0 errors; 27 warnings (baseline unchanged; none in the tokens file) |

## Glossary

- **Commit:** a saved snapshot of the project in Git.
- **Stage:** choosing which changes go into the next commit.
- **Push:** sending commits to GitHub.
- **Remote / `origin`:** the local repo's nickname for the GitHub repo it pushes to.
- **Theme Check:** Shopify's own linter for theme code, built into Shopify CLI; settings live in `.theme-check.yml`.
