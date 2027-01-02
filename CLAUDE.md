# IsshyNice Shopify theme (for PMD Beauty)

Custom theme for PMD Beauty built on a fresh Dawn 16.2.0 base. App-free, single market (US, USD), market-ready.

## Sources, in order of precedence
When documents conflict, the higher one wins:
1. `docs/BRAND_GUIDE.md`: tokens, colours, type, spacing, motion, components, section rules. Final say on anything visual or behavioural. Values come from `brief/pmd-mockups/pmd-mockups/css/tokens.css`, which it matches.
2. `brief/PMD Beauty design brief for Claude Design.md`: page specs and section order.
3. `docs/PROJECT_BRIEF.md`: goals, targets, technical standards, phases and gates.

Also read:
- `PROGRESS.md`: what's built, open questions, "needs you" list, next step. Update it at the end of every session.
- Design reference: `brief/pmd-mockups/pmd-mockups/` (each section has a `<!-- theme section: ... -->` comment listing its settings).
- `brief/BRAND_GUIDE.md` is a superseded copy; ignore it.

## How we work
- One file at a time: explain its purpose and where it fits in Dawn, show the code, explain key lines and alternatives, then wait for approval before saving.
- Build from the foundation up: tokens → base CSS → layout → snippets → sections → templates.
- No silent changes: list every file touched; propose multi-file replacements with a preview first.
- Run `shopify theme check` after each file and report results; measured numbers only, no estimates.
- Never touch the live theme or production store.

## Hard rules
- No third-party apps, scripts, jQuery, frameworks or animation libraries. Log needs as backlog items in PROGRESS.md.
- Components: use Dawn's if it does the job, extend it if it nearly does, and only then write a new one, generic and in its own file so other sections can share it.
- Market-ready: money filters only, `routes.*` for URLs, every string from `locales/`, no hard-coded currency, country or language.
- WCAG 2.2 AA: contrast pairs from the brand guide only, 44 px targets, visible focus ring, alt-text setting on every image, labelled controls, live regions for dynamic updates.
- Performance: hero image eager with fetchpriority high, everything else lazy with width/height; section CSS/JS loads only where the section renders; JS deferred.
- Motion: transform and opacity only; tokens only; disabled under `prefers-reduced-motion` and the site's reduce-motion setting.
- Tokens only: no new hex values, font sizes or spacing values outside the token file.
- Names: the theme is called IsshyNice. New files, classes, custom elements and Liquid variables start with `isshynice-` (`isshynice_`), JavaScript classes with `IsshyNice`, never with `pmd`. "PMD Beauty" stays only in text that shoppers read and in `brief/`.

## Decisions
- 2026-12-11: Brand guide has final say over the design brief and project brief (see precedence above). This means the slower mockup motion values apply, and the brief's 150–400 ms and "under 300 ms" limits do not.
- 2026-12-11: No old-theme inventory. Built from fresh Dawn; old theme not used as reference. Lighthouse baselines kept in `docs/baseline/`.
