# PMD Beauty theme: progress log

Read at the start of every session; update at the end. Sources and rules are in `CLAUDE.md`.

## Current status

- **Phase:** 1, Foundation (Phase 0 replaced by the baselines in `docs/baseline/`; see Decisions).
- **Last session:** 2026-12-21
- **Next step:** footer, then cart drawer. The header is complete: (1) main bar, (2) announcement bar, (3) mega menus (Header and Header V2), (4) mobile drill-down drawer, (5) search panel. Design reference: `brief/pmd-mockups/pmd-mockups/index.html`.
- **Checked in the preview by the developer (2026-12-16):** focus rings, contact form, add to cart.
- **Still to check in the preview:** search panel with real predictive search (live results, suggestions, "Search for", no results, on a phone too); mobile menu on a real phone (both headers, Left side and Bottom, drill-down, Escape, utility links); mega menus (hover, click, keyboard, active link, Shop all, tiles); main bar (logo from Brand settings, account pop-up, hide and return on scroll, cart count after add to cart); offers drawer on a real phone (swipe, strip at the bottom); "Announcement messages" when shown; newsletter field; price filter; "Choose options" pop-up; card rows on a phone; text cleanup on filters, cart and footer.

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
| 2026-12-16 | Buttons: 48px pills, magenta sweep on hover and focus, pressed, disabled (outline only) and loading (spinner + label) states; new `.button--light`. New tokens `--button-h`, `--tracking-button` | `assets/pmd-base.css` (section 8), `assets/pmd-tokens.css` |
| 2026-12-16 | Shared card styles for product, collection and article cards: brand shadow, 8px lift, second-image fade (products), zoom (collections, articles), token padding, title sizes, sale price colours, brand focus ring, room for shadows in sliders | `assets/component-card.css` |
| 2026-12-16 | Card shadow settings: global "Show card shadows" checkbox (Theme settings > Cards) and a "Card shadow" dropdown (Use theme setting / Show / Hide) in the 9 sections with cards | `config/settings_schema.json`, `locales/en.default.schema.json`, `snippets/pmd-head-styles.liquid`, `assets/component-card.css`, 9 `sections/*.liquid` |
| 2026-12-16 | Product card content: quick add over the photo (under the text on touch), rating with number and count, swatches (4, then +N), up to two badges, screen-reader "Save $" | `snippets/card-product.liquid`, new `snippets/pmd-badges.liquid`, `snippets/pmd-rating.liquid`, `snippets/pmd-swatches.liquid`, `assets/component-card.css`, `locales/en.default.json` |
| 2026-12-16 | Text cleanup: 72 one-line swaps (small sizes to the 14px token, faded text to full-strength scheme colours), plus floating field labels, cart count pill and other `base.css` overrides | 22 Dawn stylesheets, `assets/pmd-base.css` (section 5) |
| 2026-12-16 | Form fields: label above the field, white 48px pill with the control-grey border in every scheme, focus and error states, tinted error and success messages, matching selects and steppers. New token `--input-h`. Two Dawn bugs fixed on the password page (label not linked in other languages, missing error icon) | `assets/pmd-base.css` (section 9), `assets/pmd-tokens.css`, `assets/icon-error.svg`, `assets/icon-success.svg`, `snippets/header-search.liquid`, `snippets/country-localization.liquid`, `snippets/share-button.liquid`, `sections/main-password-header.liquid` |
| 2026-12-16 | Focus ring fix: stepper ring follows the pill; buttons inside fields (minus, plus, arrow, search, clear) get a round ring inside the button. Also fixed: clear and search buttons overlapping on the search page, search icons invisible on Dark | `assets/pmd-base.css` (section 9) |
| 2026-12-16 | Header main bar: logo left, menu centre, search, account and cart right; 56/64px; hides on scroll down, returns on scroll up, shadow after 8px; mockup outline icons. New token `--logo-h` | new `assets/pmd-header.css`, `sections/header.liquid`, `sections/header-group.json`, `assets/pmd-tokens.css`, `locales/en.default.schema.json`, `assets/component-search.css`, 5 icons (`icon-cart`, `icon-cart-empty`, `icon-account`, `icon-search`, `icon-hamburger`) |
| 2026-12-16 | Announcement bar with offers drawer: one line and "See Offers" button above the header, fixed bottom strip on phones, drawer of offer images from the bottom | `sections/announcement-bar.liquid`, new `assets/pmd-announcement.css`, new `assets/icon-chevron.svg`, `assets/icon-close-outline.svg`, `sections/header-group.json`, `locales/en.default.schema.json`, `sections/featured-product.liquid` (loads `component-slider.css` itself) |
| 2026-12-16 | Second announcement section, "Announcement messages": up to three text messages with arrows, close button and optional auto-rotate; hidden by default | new `sections/announcement-messages.liquid`, new `assets/pmd-announcement-messages.css`, `sections/header-group.json`, `locales/en.default.json`, `locales/en.default.schema.json` |
| 2026-12-16 | Offers drawer: mouse wheel scrolls the photos sideways, "See Offers" hover and focus line, arrow turns as the drawer opens and closes | `sections/announcement-bar.liquid`, `assets/pmd-announcement.css` |
| 2026-12-17 | Mobile menu drawer for both headers: menu button opens a `<dialog>` from the left or from the bottom (header setting "Opens from"); level 1 = bar items, mega items slide in a level-2 panel with "Back to menu", column headings, links and Shop all; Account, Help and support and a shipping message at the bottom (settings per header); highlighting in Liquid; Escape steps back a level. Header V2's temporary "Mobile menu" picker removed. Dawn's `header-drawer` deleted | new `snippets/pmd-menu-drawer.liquid`, new `snippets/pmd-menu-drawer-panel.liquid`, new `assets/pmd-menu-drawer.css`, `sections/header.liquid`, `sections/header-v2.liquid`, `locales/en.default.json`, `locales/en.default.schema.json`; deleted `snippets/header-drawer.liquid` |
| 2026-12-17 | Header V2 (alternative to Header, which stays unchanged): the bar is built from blocks in editor order: "Link" and three mega menu block types (columns + 1 image, grid + 2 images, 1 column + 2 images), each with its own menu from Content > Menus. Highlighting in Liquid | new `sections/header-v2.liquid`, new `snippets/pmd-header-v2-nav.liquid`, new `assets/pmd-header-v2.css`, `locales/en.default.schema.json` |
| 2026-12-21 | Search panel for both headers: search icon opens a `<dialog>` under the bar (page below dimmed, bar stays bright); labelled field with clear and search buttons; Popular searches as pills (links from a menu); 4 products from a collection before typing; live results after a 200ms pause from Shopify's predictive search (suggested terms and collections as pills, up to 8 products with photo, name, price and rating, "Search for …" link); results cached per term; live region count; Escape, close button or a click on the dimmed page closes and returns focus; down arrow from the field to the first link. New header settings "Popular searches" and "Products before typing". Rating star styles moved to `pmd-base.css` (section 10) so they work outside card pages. Dawn's search pop-up deleted; `details-modal.js` no longer loaded by `theme.liquid` | new `snippets/pmd-search-panel.liquid`, new `snippets/pmd-search-product.liquid`, new `sections/pmd-predictive-search.liquid`, new `assets/pmd-search-panel.css`, `sections/header.liquid`, `sections/header-v2.liquid`, `locales/en.default.json`, `locales/en.default.schema.json`, `assets/pmd-header.css`, `assets/pmd-base.css`, `assets/component-card.css`, `layout/theme.liquid`; deleted `snippets/header-search.liquid` |
| 2026-12-17 | Mega menus: links from the nested main menu, layout and promo tiles from "Mega menu" header blocks (Columns + 1 image, Grid + 2 images, 1 column + 2 images); link thumbnails; "Shop all" link; active link highlighting; hover (200ms), click, keyboard and Escape; bar stays while open. Dawn's two unused menu snippets deleted | new `snippets/pmd-mega-menu.liquid`, new `snippets/pmd-mega-menu-link.liquid`, `sections/header.liquid`, `assets/pmd-header.css` (sections 4 and 7), `locales/en.default.json`, `locales/en.default.schema.json`; deleted `snippets/header-dropdown-menu.liquid`, `snippets/header-mega-menu.liquid` |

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
- 2026-12-16: Buttons live in `pmd-base.css` (used on nearly every page). Secondary buttons are always solid, including over photos, where Dawn makes them see-through. On the pink band, secondary = white with the grey outline. Hover applies only on devices with a real pointer. Dawn's `.button--tertiary` is excluded; it's used for remove icons, chips and close buttons.
- 2026-12-16: Card styles are added at the end of Dawn's `component-card.css`, which already loads wherever cards render, instead of a new file linked in ~10 places. Dawn's image hover rules were removed from it. Horizontal cards (product page add-ons) keep Dawn's layout for now.
- 2026-12-16: Exception to the settings lock-down, at the developer's request: card shadows can be switched on or off globally and per section; the section wins. On/off only; the shadow values stay in the tokens (`--card-shadow` points to `--shadow-card` or `none`). Default on. The hover lift is not affected. New card sections need the `card_shadow` setting and the `card-shadow-…` class on their wrapper.
- 2026-12-16: Product badges. Sale and Sold out are automatic and come first; Best seller, New and Award winner come from the product tags `badge-best-seller`, `badge-new`, `badge-award` (lowercase). Two at most. Quick add keeps the labels "Add to cart" and "Choose options" instead of the mockup's "Quick add", because they say which one opens a pop-up.
- 2026-12-16: Text colours and sizes in Dawn's component and section stylesheets are edited in place (values only, same selectors), because those files load after `pmd-base.css`. `base.css` stays as shipped. Supporting text uses `--color-text-secondary`; links and controls use the full foreground colour. Fades on disabled, loading and image states are kept.
- 2026-12-16: Form labels are moved above the field with CSS (`order: -1`), so Dawn's form HTML stays as shipped. The border is on the input, not on the `.field` wrapper. Fields with no room above (header search, country search, share link) have the class `field--inline` and keep Dawn's floating label.
- 2026-12-16: Header settings are menu, sticky behaviour, show search, and White or Grey background. Country and language selectors, logo position, menu type, spacing, separator line and the app block slot are removed from the header.
- 2026-12-16: Header logo = Theme settings > Logo, falling back to the admin's Brand settings (`shop.brand.logo`).
- 2026-12-16: The full menu shows from 1200px, as in the mockup (Dawn: 990px). The account icon stays in the bar on mobile until the mobile drawer has an account link (part 4).
- 2026-12-16: The announcement bar follows the old theme's design at the developer's request (one line plus an offers drawer), not the mockup's three rotating messages. Rebuilt on tokens with the browser's `<dialog>`. Always on the Dark scheme. Phone strip below 600px.
- 2026-12-16: Two announcement sections, switched with the eye icon in the theme editor: "Announcement with offers" (drawer, showing) and "Announcement messages" (the mockup's version, hidden). Separate element and class names, so both can run together.
- 2026-12-16: No mouse dragging in the offers drawer (tried in a draft, dropped by the developer). The wheel scrolls it on desktop, swiping on phones.
- 2026-12-16: Theme editor changes are saved on the development theme and may not be in the local files. Before a commit, pull the changed JSON files from "Development (64c1fb-IsshyNice)" and compare first. The editor and preview only show local changes while `shopify theme dev` is running.
- 2026-12-17: Menus are nested in the admin (top item > column heading > links, 3 levels), not separate menus per dropdown: one place to edit, Shopify's active-link flags work through the levels, and the mobile drawer reads the same menu. Layout and images live on "Mega menu" blocks in the header (max 4), matched to a top item by its title (handleized, so case and spaces don't matter; renaming the item in the admin needs the block updated too).
- 2026-12-17: Parent menu items still need a link in the admin. A real URL adds a "Shop all" link (label per block; "View all" without a block) under the columns, and makes column headings links; `#` means no link. A top item with sub-links but no block shows columns without images; with no column headings, one plain list.
- 2026-12-17: Mega menu column headings are `<p>` labelling their list, not `<h2>` as in the mockup, so menu headings don't fill every page's heading outline. Learn's "Grid" layout flows groups into two height-balanced columns (4 equal groups = 2 x 2). Promo tiles use the 4:5 collection-tile token (mockup 3:4 has no token); the panel shadow uses `--shadow-card-hover`.
- 2026-12-17: Header V2, at the developer's request, as a separate section so both approaches can be compared; the original Header is not changed. One block per bar item; one block type per mega menu layout (explicit in the editor). Each mega menu block picks its own menu, whose items are the column headings. Link blocks are highlighted in Liquid by comparing the URL with `request.path` (same path = current, a path under it = active); mega menus use Shopify's link flags. V2 uses its own element names (`pmd-header-v2`, `pmd-header-v2-nav`) because Shopify loads every section's script on every page.
- 2026-12-17: Both headers are kept (developer checked Header V2 in the editor; it works). Header V2 got its missing `presets` entry. Shared work (drawer, search panel) must serve both.
- 2026-12-17: One mobile drawer snippet serves both headers: Header passes its nested main menu (plus its blocks for the Shop all labels), Header V2 passes its blocks. Built on `<dialog>` (focus trap, Escape, dimmed page); Escape on a level-2 panel goes back to level 1 first. No images in the drawer; no social links (not in the mockup). Width = `--sidebar` (445px; mockup 440 has no token); rows as tall as the bar. Shipping message has no default text, so no currency is hard-coded. "Opens from: Bottom" is a sheet that stops one bar-height below the top (at the very top of the page it overlaps the lower part of the announcement bar + header stack).

- 2026-12-21: Search panel. A modal `<dialog>` (focus stays inside, as the brief asks), opening under the header bar; the dialog itself is the dimmed area, so the bar stays bright. Popular searches are links from a menu picked in each header (not buttons that fill the field): they work before the script loads and the marketing team picks each destination. Products before typing come from a collection picked in each header (first 4). Live results show products plus Shopify's suggested terms and collections; pages and articles are left out. Results are plain links in lists, not Dawn's listbox with arrow-key selection. Own results section (`pmd-predictive-search`); Dawn's `predictive-search` section and script stay for the search results page. Search thumbnails are `--space-6` (89px; mockup 72px has no token). The search field uses the normal form-field styles (label above), not `field--inline`.

## Needs you

- [ ] WAVE summary per key page (errors, contrast errors, alerts, AIM score).
- [ ] Clean Lighthouse reruns (incognito, no extensions): home, a collection, a product, the cart.
- [ ] Search Console Core Web Vitals; GA4 bounce rate, top landing pages, device split.
- [ ] Dev store content that mirrors production: products, collections, pages, blogs, menus.
- [ ] Preview the dev theme (`shopify theme dev`) after the settings change set: brand colours, Lato at 18px, pill buttons, cart drawer. Theme Check can't see the rendered page.
- [ ] Favicon uploaded in the theme editor (files are in `brief/`, not in Git). The logo is uploaded in the admin's Brand settings.
- [ ] Main menu in Shopify admin: Shop is nested (3 sub-menus); still to nest Learn and About Us, and add Best Sellers, Bundle & Save, Blog (exact list in the mockup). Parents: a real page link for a "Shop all" link, or `#` for none.
- [ ] Search panel: create a "Popular searches" menu in Content > Menus (e.g. Wave Pro, LED mask, Microderm, Jawline; each linking to a collection, product or `/search?q=…`), then pick it and a "Products before typing" collection (e.g. Best Sellers) in the header's settings. Check Theme settings > Search has predictive search on.
- [ ] Header V2 mega menu promo images in the editor have empty alt text; fill in "Image description" for each tile.
- [ ] Both headers > Mobile menu settings: Help and support link, Shipping message (e.g. free shipping threshold), optional link, and "Opens from".
- [ ] Header V2: create one menu per mega menu (e.g. "Shop" with the 3 column headings as top items and their links nested); in the theme editor add "Header V2" to the header group, add blocks in bar order (Mega menu / Link), hide "Header". Only one header should show.
- [ ] Or, for the original Header: Theme editor > Header: add a "Mega menu" block per dropdown (Menu item = Shop, Learn, About Us; pick the layout; add tile photos with alt text). Then pull `sections/header-group.json` from the development theme.
- [ ] Announcement bar: the 8 offers all use the same test photo (SMAS mist gift) with no description or link; set the real photos, descriptions and links, then pull `sections/header-group.json` from the development theme; confirm the 25% / HOLIDAY text and the disclaimer before launch. If "Announcement messages" is used, also confirm $75 free shipping, 30% off first order and HSA/FSA, and set its links (now `/collections/all`).
- [ ] Quiz scope: questions, concerns, product mapping (if a device finder is wanted).
- [ ] Legal wording for clinical and warranty claims.
- [ ] How the EU, CA and AU domains are set up, and what they do while only US is live.
- [ ] Product card data: tag products with the badge tags; set colours on the Color option (swatches); turn on quick add and product rating in the section settings.

## Open questions

- Reviews: where do ratings and review text come from in an app-free build? The theme reads the standard `reviews.rating` and `reviews.rating_count` metafields; nothing fills them yet.
- Home page, Featured collection: the theme editor has collection `frontpage` and quick add `standard`; `templates/index.json` has `all` and `none`. Keep the editor's version? (asked 2026-12-16, not answered)

## Backlog (app-free build)

Features that would need an app go here with their native alternative.

- No app needs logged yet.

### Technical backlog

- Before launch (performance phase): consider merging `assets/pmd-base.css` into `base.css` and deleting the Dawn rules it overrides (saves ~938 bytes gzipped on first visit).
- Buttons, with the product page: style "Buy it now" (`.shopify-payment-button__button--unbranded`), still on Dawn's styles.
- Gift card page: two 12px sizes and four faded texts left in `template-giftcard.css`; fix with its buttons.
- Buttons, gift card page: `template-giftcard.css` has its own button rules and doesn't load `pmd-base.css`.
- Buttons, with the article page: the comment submit in `sections/main-article.liquid` is an `<input>`, which can't show the sweep; change it to `<button>`.
- `.button--tertiary` text is charcoal on the Dark scheme, so it can't be seen there (already so before the button step).
- Arrow nudge on button hover: add with the first section that has an arrow button.
- Collection tiles as in the mockup (4:5 photo, white text): build with the Shop by Collection section.
- Horizontal add-on cards: style with the product page.
- `field--inline` fields (country search, share link): restyle with their sections. The header search no longer uses it.
- Search panel: Dawn sends Shopify's search analytics event (`SearchUpdateEvent`) from its predictive search; ours doesn't. Add it if Shopify's search analytics are wanted.
- Search panel: the brief's skeleton shimmer for loading results isn't built; old results fade while new ones load.
- Newsletter section: separate "Sign up" button beside the field, as in the mockup; the arrow stays inside the field for now.
- Contact form: the phone field's pattern `[0-9\-]*` rejects spaces, `+` and parentheses.
- Cart page: the order note box has a square bottom-right corner (Dawn's, for the drag handle).
- Password page and gift card still read only `settings.logo`; add the Brand settings fallback.
- Home page: the header logo is wrapped in the `<h1>` (Dawn); remove it when the hero has its own H1.
- With Header V2, `assets/media-gallery.js` (and `quick-order-list.js`) look for `sticky-header`, so the bar may reappear when the product gallery scrolls the page. Point them at `pmd-header-v2` too if V2 is kept.
- Both headers still load Dawn's `component-menu-drawer.css`; check whether the collection page's mobile filters need it (filters step) before removing. `pmd-header.css` still has two rules for Dawn's old drawer (`.menu-drawer-container`, `header-drawer`) to remove.
- Mobile menu: help and shipping icons are Dawn's filled icons, not the mockup's outline ones.
- `snippets/cart-notification.liquid` is no longer used; delete or replace it with the cart drawer step.
- Mega menu panel height allows for the announcement bar (`--announcement-h`) even when it's hidden or scrolled away; fine unless a panel is taller than the screen.
- Product page, phones: the planned sticky "Add to cart" bar and the announcement strip both sit at the bottom of the screen; decide which one shows.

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
| 2026-12-16 | Buttons (`pmd-base.css` section 8, 2 tokens) | 0 errors; 25 warnings (unchanged; none in PMD files). Every `var(--…)` in section 8 exists |
| 2026-12-16 | Cards (`component-card.css`) | 0 errors; 25 warnings (unchanged) |
| 2026-12-16 | Card shadow settings (13 files) | 0 errors; 25 warnings (unchanged) |
| 2026-12-16 | Product card content (6 files) | 0 errors; 25 warnings (unchanged) |
| 2026-12-16 | Text cleanup (23 files) | 0 errors; 25 warnings (unchanged). No text under 14px left in component and section stylesheets, except the gift card page |
| 2026-12-16 | Form fields (8 files) | 0 errors; 25 warnings (unchanged) |
| 2026-12-16 | Focus ring fix (`pmd-base.css`) | 0 errors; 25 warnings (unchanged) |
| 2026-12-16 | Header main bar (11 files) | 0 errors; 28 warnings (25 before): 2 unused Dawn snippets and 2 unused drawer parameters added, 1 old warning gone |
| 2026-12-16 | Announcement bar (7 files) | 0 errors; 28 warnings (unchanged) |
| 2026-12-16 | Announcement messages (5 files) | 0 errors; 28 warnings (unchanged) |
| 2026-12-16 | Offers drawer wheel, hover and arrow (2 files) | 0 errors; 28 warnings (unchanged) |
| 2026-12-21 | Search panel (4 new, 8 edited, 1 deleted) | 0 errors; 23 warnings (unchanged); none in new or edited files. New CSS: every `var(--…)` exists (except `--pmd-search-top`, set by the script), no raw values besides the 750/990px breakpoints. Draft tested in Chrome at 1280 and 390px and with reduced motion: 30 of 30 checks (open, focus, label, keyboard, focus rings, live results, request parameters, count announcement, escaped text, cache, clear, empty submit, Escape, dimmed-page click, close button, focus return, phone scrolling, 44px targets, 0 JS errors). Screenshots caught 4 layout bugs (clear button showing when empty, photo-less product squeezed, long "Search for" underline, uneven gaps), fixed and re-tested |
| 2026-12-17 | Mobile menu drawer (3 new, 4 edited, 1 deleted) | 0 errors; 23 warnings (26 before: Dawn's header-drawer had 3). Draft tested in Chrome at 390 and 600px, both headers, left and bottom: open, panels, Escape, back, backdrop, resize, highlighting, 0 JS errors |
| 2026-12-17 | Header V2 (4 files) | 0 errors; 26 warnings (unchanged); none in new files. Draft tested in Chrome: panels, keyboard, highlighting on 7 paths, 0 JS errors |
| 2026-12-17 | Mega menus (6 files, 2 deleted) | 0 errors; 26 warnings (2 orphaned Dawn snippets deleted); none in new files. Draft also tested in Chrome: hover, click, keyboard, Escape, focus rings, reduced motion, 0 JS errors |

## Glossary

- **Commit:** a saved snapshot of the project in Git.
- **Stage:** choosing which changes go into the next commit.
- **Push:** sending commits to GitHub.
- **Remote / `origin`:** the local repo's nickname for the GitHub repo it pushes to.
- **Theme Check:** Shopify's own linter for theme code, built into Shopify CLI; settings live in `.theme-check.yml`.
