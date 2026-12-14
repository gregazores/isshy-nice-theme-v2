# PMD Beauty theme: progress log

Read at the start of every session; update at the end. Sources and rules are in `CLAUDE.md`.

## Current status

- **Phase:** 1, Foundation (Phase 0 replaced by the baselines in `docs/baseline/`; see Decisions).
- **Last session:** 2026-12-12
- **Next step:** the first theme file: design tokens (from `docs/BRAND_GUIDE.md` and `brief/pmd-mockups/pmd-mockups/css/tokens.css`).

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

## Decisions

- 2026-12-11: Brand guide outranks the design brief and project brief; slower mockup motion values apply.
- 2026-12-11: No old-theme inventory; built from fresh Dawn. Phase 0 is covered by the Lighthouse baselines.
- 2026-12-11: Single market, US / USD.
- 2026-12-12: No `.shopifyignore`. Shopify CLI only uploads theme folders, so docs and briefs never reach Shopify. Revisit `config/settings_data.json` before launch.
- 2026-12-12: Developer runs Git add, commit and push in VS Code; Claude suggests the message and verifies afterwards.
- 2026-12-12: MatchingTranslations is off in `.theme-check.yml`. Dawn ships ~40 partly translated language files, which produced 35,006 errors on the untouched base and would add ~40 per new English string. TranslationKeyExists stays on. Turn the check back on for specific languages if they are ever maintained.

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

## Glossary

- **Commit:** a saved snapshot of the project in Git.
- **Stage:** choosing which changes go into the next commit.
- **Push:** sending commits to GitHub.
- **Remote / `origin`:** the local repo's nickname for the GitHub repo it pushes to.
- **Theme Check:** Shopify's own linter for theme code, built into Shopify CLI; settings live in `.theme-check.yml`.
